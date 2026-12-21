// Every sound is synthesised with Web Audio at run time: no sound files.
// Clicks, ratchets, the press thump, a low room hum, rain and the clock all come from oscillators and noise.

let ctx = null;
let master = null;
let muted = false;
let ambienceStarted = false;
let noiseBuffer = null;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.6;
  master.connect(ctx.destination);
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return ctx;
}

/** Call from a user gesture: browsers only start audio after one. */
export function unlockAudio() {
  const c = ensure();
  if (!c) return;
  if (c.state === 'suspended') c.resume();
  if (!ambienceStarted) {
    ambienceStarted = true;
    startAmbience();
  }
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.6;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = 'sine', gain = 0.3, when = 0, slideTo = null) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur, filterFreq, gain = 0.3, when = 0, q = 1, type = 'bandpass') {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = filterFreq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t, Math.random());
  src.stop(t + dur + 0.02);
}

const SOUNDS = {
  tick: () => noise(0.03, 3200, 0.25, 0, 4),
  pickup: () => { noise(0.05, 1800, 0.3); tone(660, 0.12, 'triangle', 0.12, 0.02); },
  nope: () => tone(140, 0.18, 'square', 0.08),
  beep: () => tone(1180, 0.07, 'square', 0.07),
  buzz: () => { tone(110, 0.35, 'sawtooth', 0.15); tone(116, 0.35, 'sawtooth', 0.12); },
  unlock: () => { noise(0.04, 2500, 0.4); tone(320, 0.2, 'triangle', 0.25, 0.05); noise(0.08, 900, 0.35, 0.09); },
  ratchet: () => { noise(0.025, 2600, 0.35, 0, 6); tone(1900, 0.02, 'square', 0.04); },
  drawer: () => noise(0.45, 500, 0.35, 0, 0.8, 'lowpass'),
  safe: () => { tone(80, 0.5, 'sine', 0.4); noise(0.6, 300, 0.3, 0.05, 0.7, 'lowpass'); tone(520, 0.25, 'triangle', 0.1, 0.1); },
  press: () => { tone(55, 0.7, 'sine', 0.6); noise(0.25, 220, 0.6, 0, 0.7, 'lowpass'); noise(0.15, 1600, 0.2, 0.05); },
  squelch: () => { noise(0.25, 700, 0.3, 0, 2); tone(200, 0.2, 'sine', 0.1, 0, 120); },
  wipe: () => noise(0.4, 1400, 0.25, 0, 0.6),
  glint: () => { tone(1568, 0.4, 'sine', 0.08); tone(2093, 0.5, 'sine', 0.06, 0.08); },
  paper: () => noise(0.3, 3800, 0.2, 0, 0.5),
  door: () => { tone(90, 1.2, 'sawtooth', 0.12, 0, 60); noise(1.0, 400, 0.25, 0.1, 0.8, 'lowpass'); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.7, 'triangle', 0.15, i * 0.14)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, 'triangle', 0.15, i * 0.18)),
  hint: () => { tone(880, 0.15, 'sine', 0.1); tone(1320, 0.25, 'sine', 0.08, 0.1); },
  clock: () => noise(0.02, 5000, 0.08, 0, 8),
  page: () => noise(0.18, 4200, 0.15, 0, 0.7),
};

export function sfx(name) {
  if (!ctx || muted) return;
  const play = SOUNDS[name];
  if (play) play();
}

function startAmbience() {
  if (!ctx) return;
  // low electrical hum of the lamp
  const hum = ctx.createOscillator();
  hum.frequency.value = 50;
  const humGain = ctx.createGain();
  humGain.gain.value = 0.025;
  hum.connect(humGain).connect(master);
  hum.start();
  // rain on the roof: looped filtered noise
  const rain = ctx.createBufferSource();
  rain.buffer = noiseBuffer;
  rain.loop = true;
  const rf = ctx.createBiquadFilter();
  rf.type = 'highpass';
  rf.frequency.value = 2400;
  const rg = ctx.createGain();
  rg.gain.value = 0.03;
  rain.connect(rf).connect(rg).connect(master);
  rain.start();
}

export const SOUND_COUNT = Object.keys(SOUNDS).length + 2;
