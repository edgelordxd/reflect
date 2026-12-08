import type { Colors } from '../liquid-bg';

/** The design-system token each colour uniform is read from. */
export const COLOR_TOKENS: Record<keyof Colors, string> = {
  C0: '--blob-1',
  C1: '--blob-2',
  C2: '--blob-3',
  C3: '--blob-4',
  C4: '--blob-5',
  C5: '--blob-6',
  BG: '--page',
};

/** 6x the calm speed of the original demo. */
export const SPEED = 6;

/** About 30 frames a second. */
export const FRAME_MS = 33;

/** Draws the triangle that covers the whole screen; the fragment shader paints every pixel. */
export const VERTEX_SHADER = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }';

/** The Silk shader: six blobs on slow orbits, warped by noise and blended over the page colour.
 *  Uniforms: R resolution, T time, C0..C5 blob colours, BG page colour. */
export const FRAGMENT_SHADER = `precision mediump float;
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

/** The shader's clock at the start: a moment where the blobs are already spread out. */
export const START_TIME = 40;

/** The canvas is drawn at 1/RESOLUTION_DIVISOR of the screen and stretched: soft blobs need no more. */
export const RESOLUTION_DIVISOR = 2;

/** A long pause between frames (a background tab) counts as at most this many seconds, so nothing jumps. */
export const MAX_FRAME_SECONDS = 0.1;

/** A colour channel this close to its target snaps to it, so the loop can stop. */
export const COLOR_EPSILON = 0.002;

/** Each frame a colour moves this fraction of the way to a new token colour. */
export const COLOR_EASE = 0.12;
