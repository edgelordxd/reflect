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
type RGB = [number, number, number];

/** The shader's colour uniforms: six blobs (C0..C5) and the page colour under them (BG). */
type Colors = Record<'C0' | 'C1' | 'C2' | 'C3' | 'C4' | 'C5', RGB> & { BG: RGB };

/** The design-system token each colour uniform is read from. */
const COLOR_TOKENS: Record<keyof Colors, string> = {
  C0: '--blob-1',
  C1: '--blob-2',
  C2: '--blob-3',
  C3: '--blob-4',
  C4: '--blob-5',
  C5: '--blob-6',
  BG: '--page',
};

/** 6x the calm speed of the original demo. */
const SPEED = 6;

/** About 30 frames a second. */
const FRAME_MS = 33;

/** Draws the triangle that covers the whole screen; the fragment shader paints every pixel. */
const VERTEX_SHADER = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';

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

  // Uniforms: R resolution, T time, C0..C5 blob colours, BG page colour.
  const FRAG = `precision mediump float;
uniform vec2 R; uniform float T; uniform vec3 C0, C1, C2, C3, C4, C5, BG;
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0., a = .5; mat2 m = mat2(1.6,1.2,-1.2,1.6); for (int i = 0; i < 5; i++) { v += a*noise(p); p = m*p; a *= .5; } return v; }
void main(){
  float A = R.x/R.y;
  vec2 p = gl_FragCoord.xy/R.y;
  vec2 w = p + .18*vec2(fbm(p*1.4+T*.04), fbm(p*1.4+vec2(7.1,3.3)-T*.035)) - .09;
  vec2 c0 = vec2(.25*A,.82) + .22*vec2(sin(T*.11), cos(T*.09));
  vec2 c1 = vec2(.85*A,.68) + .22*vec2(cos(T*.08+1.), sin(T*.12+2.));
  vec2 c2 = vec2(.3*A,.2) + .24*vec2(sin(T*.07+3.), cos(T*.1+1.));
  vec2 c3 = vec2(.82*A,.14) + .2*vec2(cos(T*.1+4.), sin(T*.08+5.));
  vec2 c4 = vec2(.55*A,.5) + .25*vec2(sin(T*.06+2.), cos(T*.09+4.));
  vec2 c5 = vec2(.15*A,.5) + .22*vec2(cos(T*.09+5.), sin(T*.07+1.));
  float w0 = 1./(pow(distance(w,c0),3.)+.004), w1 = 1./(pow(distance(w,c1),3.)+.004);
  float w2 = 1./(pow(distance(w,c2),3.)+.004), w3 = 1./(pow(distance(w,c3),3.)+.004);
  float w4 = 1./(pow(distance(w,c4),3.)+.004), w5 = 1./(pow(distance(w,c5),3.)+.004);
  vec3 col = (C0*w0 + C1*w1 + C2*w2 + C3*w3 + C4*w4 + C5*w5)/(w0+w1+w2+w3+w4+w5);
  col = mix(col, mix(BG,col,.55), smoothstep(0.,.4,fbm(w*2.+T*.03)-.35));
  col += (hash(gl_FragCoord.xy+fract(T))-.5)/255.;
  gl_FragColor = vec4(col, 1.);
}`;

  // Compile both shaders and link them into one program.
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
  };
  const vertexShader = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragmentShader = compile(gl.FRAGMENT_SHADER, FRAG);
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

  let time = 40;
  let lastFrameTime = 0;
  let animationFrameId = 0;

  /** Half the screen's resolution. */
  function resize() {
    // The on-screen keyboard shrinks innerHeight: keep the tallest height for the same width so the colours don't jump.
    const width = Math.max(1, Math.round(innerWidth / 2));
    const screenHeight = Math.max(1, Math.round(innerHeight / 2));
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

        if (Math.abs(difference) > 0.002) {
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
      const secondsPassed = lastFrameTime ? Math.min(0.1, (now - lastFrameTime) / 1000) : 0;
      lastFrameTime = now;

      const still = isStill();
      if (!still) time += secondsPassed * SPEED;
      const colorsMoving = easeColors(still ? 1 : 0.12);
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
