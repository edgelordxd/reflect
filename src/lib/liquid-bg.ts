/* Жидкий фон «Шёлк» — общий модуль дизайн-системы Aspect (glass.md, «Фон»). Выбор пользователя 04.12.2026:
   вариант «Шёлк», скорость ×6 (демо https://claude.ai/artifact/3ssCeq1fPVKucyYE9A7yzy).
   Перенос references/liquid-bg.js скилла project-color-artifact-style; вызывается один раз в main.ts.
   Шесть пастельных пятен --blob-1..6 (сиреневое, голубое, розовое, мятное, жёлтое, оранжевое; выбор 07.12.2026) медленно плывут по орбитам и перетекают друг в друга на основе --page.
   Цвета берутся из токенов: сменились токены (другой проект, data-group) — фон плавно перетекает к новым сам.

   Не нагружает телефон: рисует в половинном разрешении, не чаще 30 кадров в секунду, на скрытой вкладке стоит.
   Неподвижный кадр: «уменьшить движение» (системное или data-motion="reduce").
   Без модуля остаются неподвижные пятна body::before из glass.css: нет WebGL, высокая контрастность Windows,
   data-glass="off" (настройка для слабого телефона). «Уменьшить прозрачность» фон не выключает: она про стекло
   карточек, а сам фон непрозрачный (в Windows «Эффекты прозрачности» часто выключены, и фон пропадал). */
type RGB = [number, number, number];
type Cols = Record<'C0' | 'C1' | 'C2' | 'C3' | 'C4' | 'C5', RGB> & { BG: RGB };

export function liquidBg(): { refresh: () => void; stop: () => void } | null {
  const root = document.documentElement;
  const off = () => matchMedia('(forced-colors: active)').matches || root.dataset.glass === 'off';
  if (off() || document.querySelector('canvas.liquid-bg')) return null;
  const cv = document.createElement('canvas');
  cv.className = 'liquid-bg';
  cv.setAttribute('aria-hidden', 'true');
  const ctx = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
  if (!ctx) return null;
  const gl: WebGLRenderingContext = ctx;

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
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }');
  const fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const NAMES = ['R', 'T', 'C0', 'C1', 'C2', 'C3', 'C4', 'C5', 'BG'] as const;
  const U = Object.fromEntries(NAMES.map((n) => [n, gl.getUniformLocation(prog, n)])) as Record<
    (typeof NAMES)[number],
    WebGLUniformLocation | null
  >;

  // Цвета токенов в RGB 0..1: браузер сам разбирает hex, rgb() и color-mix().
  const px = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const rgb = (s: string): RGB => {
    px.clearRect(0, 0, 1, 1);
    px.fillStyle = '#fff';
    px.fillStyle = s || '#fff';
    px.fillRect(0, 0, 1, 1);
    const d = px.getImageData(0, 0, 1, 1).data;
    return [(d[0] ?? 255) / 255, (d[1] ?? 255) / 255, (d[2] ?? 255) / 255];
  };
  const TOK: Record<keyof Cols, string> = {
    C0: '--blob-1',
    C1: '--blob-2',
    C2: '--blob-3',
    C3: '--blob-4',
    C4: '--blob-5',
    C5: '--blob-6',
    BG: '--page',
  };
  const read = (): Cols => {
    const cs = getComputedStyle(root),
      o = {} as Cols;
    for (const k of Object.keys(TOK) as (keyof Cols)[]) o[k] = rgb(cs.getPropertyValue(TOK[k]).trim());
    return o;
  };
  let target = read();
  const cur = read();

  const SPEED = 6; // выбор пользователя: ×6 к спокойной скорости демо
  // Calm mode (html[data-bg='still'], menu switch) freezes the frame like reduced motion does.
  const still = () =>
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    root.dataset.motion === 'reduce' ||
    root.dataset.bg === 'still';
  let t = 40,
    last = 0,
    raf = 0;
  function size() {
    // The on-screen keyboard shrinks innerHeight: keep the tallest height for the same width so the colours don't jump.
    const w = Math.max(1, Math.round(innerWidth / 2)),
      tall = Math.max(1, Math.round(innerHeight / 2)),
      h = cv.width === w ? Math.max(cv.height, tall) : tall;
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
  }
  function draw() {
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.R, cv.width, cv.height);
    gl.uniform1f(U.T, t);
    for (const k of Object.keys(cur) as (keyof Cols)[]) gl.uniform3fv(U[k], cur[k]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function ease(k: number) {
    let moving = false;
    for (const n of Object.keys(cur) as (keyof Cols)[])
      for (let i = 0; i < 3; i++) {
        const tv = target[n][i as 0 | 1 | 2],
          cv_ = cur[n][i as 0 | 1 | 2];
        const d = tv - cv_;
        if (Math.abs(d) > 0.002) {
          cur[n][i as 0 | 1 | 2] = cv_ + d * k;
          moving = true;
        } else cur[n][i as 0 | 1 | 2] = tv;
      }
    return moving;
  }
  function frame(now: number) {
    raf = 0;
    if (document.hidden) return;
    if (now - last >= 33) {
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      const st = still();
      if (!st) t += dt * SPEED;
      const fading = ease(st ? 1 : 0.12);
      draw();
      if (st && !fading) return; // неподвижный кадр нарисован, ждём перемен
    }
    raf = requestAnimationFrame(frame);
  }
  const kick = () => {
    if (!raf && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  };
  function refresh() {
    if (off()) {
      stop();
      return;
    }
    target = read();
    kick();
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    cv.remove();
    root.classList.remove('has-liquid-bg');
    mo.disconnect();
  }

  const mo = new MutationObserver(refresh);
  mo.observe(root, {
    attributes: true,
    attributeFilter: ['data-bg', 'data-group', 'data-tint', 'data-motion', 'data-glass', 'style', 'class'],
  });
  addEventListener('resize', () => {
    size();
    kick();
  });
  document.addEventListener('visibilitychange', kick);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', kick);
  cv.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    stop();
  });

  document.body.prepend(cv);
  root.classList.add('has-liquid-bg');
  size();
  draw();
  kick();
  return { refresh, stop };
}
