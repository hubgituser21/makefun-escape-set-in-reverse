// The printing of the picture. The room is painted flat on a plate, then this module "prints" it:
// an ink outline round every shape, two inks chosen by lamplight, one spot red, a halftone screen in
// the shadows and colour that sits a hair off its outline, like a 1958 newspaper. It is one WebGL
// pass written here by hand; without WebGL the plain painted plate is shown instead.

import { MOODS } from './inks.js';

const VERT = `
attribute vec2 p; varying vec2 uv;
void main() { uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `
precision highp float;
varying vec2 uv;
uniform sampler2D plate;
uniform vec2 size;
uniform vec3 cool[3];
uniform vec3 warm[3];
uniform vec3 lamp;      // x, y in pixels, radius
uniform vec2 gain;      // tone everywhere, extra tone under the lamp

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
vec3 at(vec2 px) { return texture2D(plate, px / size).rgb; }
float luma(vec3 c) { return dot(c, vec3(.30, .55, .15)); }
vec3 ramp(vec3 a, vec3 b, vec3 c, float t) {
  return t < .42 ? mix(a, b, smoothstep(0., .42, t)) : mix(b, c, smoothstep(.42, .95, t));
}

void main() {
  vec2 px = uv * size;
  // the line wavers a little, as a line cut by hand does
  vec2 w = (vec2(noise(px / 11.), noise(px / 11. + 40.)) - .5) * 1.5;
  vec2 q = px + w;

  // outline: how sharply the painting changes across a pen's width
  float r = 1.15;
  vec3 l = at(q - vec2(r, 0.)), rr = at(q + vec2(r, 0.));
  vec3 u = at(q - vec2(0., r)), d = at(q + vec2(0., r));
  vec3 gx = abs(rr - l), gy = abs(d - u);
  float e = max(max(max(gx.r, gx.g), gx.b), max(max(gy.r, gy.g), gy.b));
  float line = smoothstep(.07, .26, e);

  // colour, printed slightly off register
  vec3 c = at(q + vec2(1.4, 1.));
  float y = luma(c);

  // lamplight decides between the cool ink and the warm one
  float dist = length((px - lamp.xy) * vec2(1., 1.12)) / lamp.z;
  float lit = 1. - smoothstep(.10, 1., dist);
  float warmth = clamp(smoothstep(-.02, .20, c.r - c.b) * (.62 + .55 * lit) + .10 * lit, 0., 1.);
  float tone = clamp(pow(y, .74) * (gain.x + gain.y * lit), 0., 1.);
  vec3 col = mix(ramp(cool[0], cool[1], cool[2], tone), ramp(warm[0], warm[1], warm[2], tone), warmth);
  col = mix(col, c, .20);

  // the spot colour: only true reds take it
  float red = smoothstep(.20, .36, c.r - max(c.g, c.b) * 1.12) * step(c.b, c.r * .62) * smoothstep(.0, .1, c.r * .42 - c.g);
  col = mix(col, vec3(.80, .115, .070) * (.45 + 1.0 * c.r), red * .92);

  // halftone screen, 45 degrees: dots grow as the tone falls
  mat2 rot = mat2(.7071, -.7071, .7071, .7071);
  vec2 g = rot * px / 5.2;
  vec2 cell = fract(g) - .5;
  float want = 1. - smoothstep(.06, .62, tone);
  float radius = .12 + .46 * want;
  float dot_ = 1. - smoothstep(radius - .14, radius + .10, length(cell));
  col *= 1. - .30 * dot_ * smoothstep(.02, .30, want) * (1. - .75 * smoothstep(.80, 1., want));

  // the outline itself, softer where the lamp is hottest
  col = mix(col, cool[0] * .45, line * (.88 - .25 * lit * tone));

  // the picture falls away at its edges; the paper shows through as grain
  vec2 v = uv - .5;
  col *= 1. - .55 * smoothstep(.40, .80, length(v * vec2(1.05, 1.12)));
  col += (hash(floor(px / 1.6)) - .5) * .016;
  gl_FragColor = vec4(col, 1.);
}`;

let press = null;

function compile(gl, type, source) {
  const s = gl.createShader(type);
  gl.shaderSource(s, source);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

function buildPress(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return { gl: null };
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  const at = (name) => gl.getUniformLocation(program, name);
  return { gl, canvas, at: { size: at('size'), cool: at('cool'), warm: at('warm'), lamp: at('lamp'), gain: at('gain') }, inks: null };
}

/** The room's ink drifts from one mood to the next instead of snapping. */
function mixInks(now, mood, k) {
  const flat = [...mood.cool.flat(), ...mood.warm.flat(), ...mood.gain];
  return now ? now.map((v, i) => v + (flat[i] - v) * k) : flat;
}

/**
 * Prints the painted plate and returns the canvas to show.
 * `lamp` is { x, y, r } in plate pixels; `snap` skips the slow change of ink (staged pictures).
 */
export function printPlate(plate, moodName, lamp, snap) {
  if (!press) {
    try {
      press = buildPress(plate.width, plate.height);
    } catch (err) {
      console.warn('print look unavailable, showing the plain plate:', err.message);
      press = { gl: null };
    }
  }
  const { gl } = press;
  if (!gl || gl.isContextLost()) return plate;
  press.inks = mixInks(press.inks, MOODS[moodName], snap ? 1 : 0.05);
  gl.viewport(0, 0, plate.width, plate.height);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, plate);
  gl.uniform2f(press.at.size, plate.width, plate.height);
  gl.uniform3fv(press.at.cool, press.inks.slice(0, 9));
  gl.uniform3fv(press.at.warm, press.inks.slice(9, 18));
  gl.uniform3f(press.at.lamp, lamp.x, lamp.y, lamp.r);
  gl.uniform2f(press.at.gain, press.inks[18], press.inks[19]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return press.canvas;
}
