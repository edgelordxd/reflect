/* Liquid "Silk" background: a shared module of the Aspect design system (glass.md, "Background"), the "Silk"
   variant at 6x speed. Ported from references/liquid-bg.js of the project-color-artifact-style skill; started once.
   Six pastel blobs --blob-1..6 (lilac, sky, pink, mint, yellow, orange) drift on orbits and flow into each other over
   --page. Colours come from the tokens: when the tokens change (another project, data-group), the background flows
   to the new ones by itself.

   Easy on a phone: half resolution, at most 30 frames a second, paused on a hidden tab.
   A still frame under reduced motion (system setting or data-motion="reduce").
   Without this module the still blobs of body::before in glass.css stay: no WebGL, Windows high contrast, or
   data-glass="off" (the weak-phone setting). Reduced transparency does not turn it off: that setting is about the
   glass of the cards, and the background itself is opaque (on Windows transparency effects are often off, and the
   background used to vanish). */
import {
  COLOR_EASE,
  COLOR_EPSILON,
  COLOR_TOKENS,
  FRAGMENT_SHADER,
  FRAME_MS,
  MAX_FRAME_SECONDS,
  RESOLUTION_DIVISOR,
  SPEED,
  START_TIME,
  VERTEX_SHADER,
} from './constants/liquid-bg';
type RGB = [number, number, number];

/** The shader's colour uniforms: six blobs (C0..C5) and the page colour under them (BG). */
export type Colors = Record<'C0' | 'C1' | 'C2' | 'C3' | 'C4' | 'C5', RGB> & { BG: RGB };

export function liquidBg(): { refresh: () => void; stop: () => void } | null {
  const root = document.documentElement;
  const isTurnedOff = () => matchMedia('(forced-colors: active)').matches || root.dataset.glass === 'off';
  if (isTurnedOff() || document.querySelector('canvas.liquid-bg')) return null;

  const canvas = document.createElement('canvas');
  canvas.className = 'liquid-bg';
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('webgl', {
    antialias: false,
    alpha: false,
    depth: false,
    powerPreference: 'low-power',
  });
  if (!context) return null;
  const gl: WebGLRenderingContext = context;

  // Compile both shaders and link them into one program.
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
  };
  const vertexShader = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragmentShader = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vertexShader || !fragmentShader) return null;

  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // One triangle larger than the screen, so it covers every pixel.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const positionLocation = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

  const UNIFORM_NAMES = ['R', 'T', 'C0', 'C1', 'C2', 'C3', 'C4', 'C5', 'BG'] as const;
  const uniforms = Object.fromEntries(
    UNIFORM_NAMES.map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Record<(typeof UNIFORM_NAMES)[number], WebGLUniformLocation | null>;

  // Token colours as RGB 0..1: the browser itself parses hex, rgb() and color-mix() by painting one pixel.
  const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const toRgb = (color: string): RGB => {
    pixel.clearRect(0, 0, 1, 1);
    pixel.fillStyle = '#fff';
    pixel.fillStyle = color || '#fff';
    pixel.fillRect(0, 0, 1, 1);
    const [red, green, blue] = pixel.getImageData(0, 0, 1, 1).data;
    return [(red ?? 255) / 255, (green ?? 255) / 255, (blue ?? 255) / 255];
  };

  const readColors = (): Colors => {
    const styles = getComputedStyle(root);
    const colors = {} as Colors;
    for (const name of Object.keys(COLOR_TOKENS) as (keyof Colors)[])
      colors[name] = toRgb(styles.getPropertyValue(COLOR_TOKENS[name]).trim());
    return colors;
  };

  // The colours flow from `shown` towards `target` when the tokens change.
  let target = readColors();
  const shown = readColors();

  // Calm mode (html[data-bg='still'], menu switch) freezes the frame like reduced motion does.
  const isStill = () =>
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    root.dataset.motion === 'reduce' ||
    root.dataset.bg === 'still';

  let time = START_TIME;
  let lastFrameTime = 0;
  let animationFrameId = 0;

  /** Half the screen's resolution. */
  function resize() {
    // The on-screen keyboard shrinks innerHeight: keep the tallest height for the same width so the colours don't jump.
    const width = Math.max(1, Math.round(innerWidth / RESOLUTION_DIVISOR));
    const screenHeight = Math.max(1, Math.round(innerHeight / RESOLUTION_DIVISOR));
    const height = canvas.width === width ? Math.max(canvas.height, screenHeight) : screenHeight;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  }

  function draw() {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.R, canvas.width, canvas.height);
    gl.uniform1f(uniforms.T, time);
    for (const name of Object.keys(shown) as (keyof Colors)[]) gl.uniform3fv(uniforms[name], shown[name]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Moves the shown colours a step (fraction 0..1) towards the target ones. True while any colour is still moving. */
  function easeColors(fraction: number) {
    let moving = false;

    for (const name of Object.keys(shown) as (keyof Colors)[])
      for (let channel = 0 as 0 | 1 | 2; channel < 3; channel++) {
        const targetValue = target[name][channel];
        const shownValue = shown[name][channel];
        const difference = targetValue - shownValue;

        if (Math.abs(difference) > COLOR_EPSILON) {
          shown[name][channel] = shownValue + difference * fraction;
          moving = true;
        } else {
          shown[name][channel] = targetValue;
        }
      }

    return moving;
  }

  function frame(now: number) {
    animationFrameId = 0;
    if (document.hidden) return;

    if (now - lastFrameTime >= FRAME_MS) {
      const secondsPassed = lastFrameTime ? Math.min(MAX_FRAME_SECONDS, (now - lastFrameTime) / 1000) : 0;
      lastFrameTime = now;

      const still = isStill();
      if (!still) time += secondsPassed * SPEED;
      const colorsMoving = easeColors(still ? 1 : COLOR_EASE);
      draw();

      if (still && !colorsMoving) return; // the still frame is drawn: wait for a change
    }

    animationFrameId = requestAnimationFrame(frame);
  }

  /** Starts the frame loop if it is not running and the tab is visible. */
  const startLoop = () => {
    if (!animationFrameId && !document.hidden) {
      lastFrameTime = 0;
      animationFrameId = requestAnimationFrame(frame);
    }
  };

  function refresh() {
    if (isTurnedOff()) {
      stop();
      return;
    }
    target = readColors();
    startLoop();
  }

  function stop() {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = 0;
    canvas.remove();
    root.classList.remove('has-liquid-bg');
    settingsObserver.disconnect();
  }

  // Tokens, tint, calm mode and motion settings all live on <html>: any change there may change the background.
  const settingsObserver = new MutationObserver(refresh);
  settingsObserver.observe(root, {
    attributes: true,
    attributeFilter: ['data-bg', 'data-group', 'data-tint', 'data-motion', 'data-glass', 'style', 'class'],
  });

  addEventListener('resize', () => {
    resize();
    startLoop();
  });
  document.addEventListener('visibilitychange', startLoop);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', startLoop);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    stop();
  });

  document.body.prepend(canvas);
  root.classList.add('has-liquid-bg');
  resize();
  draw();
  startLoop();

  return { refresh, stop };
}
