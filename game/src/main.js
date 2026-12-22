// SET IN REVERSE — boot and main loop. One canvas, one state object, sixty frames a second.

import { createState, timeLeft, say } from './state.js';
import { randomSeed } from './seed.js';
import { drawFrame } from './render.js';
import { attachInput, clickAt, keyDown } from './input.js';
import { loadGame, saveGame, clearSave } from './save.js';
import { stageShot } from './shots.js';
import { chooseEnding } from './endings.js';
import { openOverlay } from './overlays.js';
import { speak } from './foreman.js';
import { sfx } from './audio.js';
import { updateFx } from './feedback-fx.js';
import { HOTSPOTS } from './hotspots.js';
import { ROOM, slotRect } from './layout.js';
import { updateCamera } from './camera.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = params.get('seed');
const canvas = document.getElementById('screen');
const ctx = canvas.getContext('2d');

function freshState() {
  return createState(seedParam !== null ? Number(seedParam) >>> 0 : randomSeed());
}

let state = (!shot && !params.has('new') && seedParam === null && loadGame()) || freshState();
if (shot) {
  document.body.classList.add('shot');
  stageShot(state, shot);
}

function approach(cur, target, rate, dt) {
  return cur + (target - cur) * Math.min(1, rate * dt);
}

function update(dt) {
  state.stamp += dt;
  if (state.frozen) return;
  updateFx(state, dt);
  updateCamera(state, dt);
  if (!state.ended && !document.hidden) state.elapsed += dt;
  const a = state.anim;
  const t = state.animTargets;
  a.lever = approach(a.lever, t.lever, 14, dt);
  a.drawer = approach(a.drawer, t.drawer, 5, dt);
  a.safe = approach(a.safe, t.safe, 3, dt);
  a.door = approach(a.door, t.door, 1.6, dt);
  a.rounce = approach(a.rounce, a.rounceTarget, 4, dt);
  a.shake = Math.max(0, a.shake - dt * 3);
  a.flash = Math.max(0, a.flash - dt * 2);
  if (!state.pressWarned && timeLeft(state) <= 0 && !state.ended) {
    state.pressWarned = true;
    sfx('press');
    speak(state, 'Midnight. Hear it? The press is running without you. Keep going, nak — late is better than never.');
    say(state, 'THUMP. THUMP. The press has started its run in the dark. You are late — but the door can still be opened.');
  }
  if (state.wantsExit && !state.ended) {
    state.wantsExit = false;
    state.ended = chooseEnding(state).id;
    sfx(state.ended === 'late-edition' ? 'lose' : 'win');
    openOverlay(state, 'ending');
    clearSave();
  }
  if (state.wantsRestart) {
    clearSave();
    state = createState(randomSeed());
  }
}

let last = performance.now();
let saveTimer = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  update(dt);
  drawFrame(ctx, state);
  saveTimer += dt;
  if (saveTimer > 2 && !shot) {
    saveTimer = 0;
    if (!state.ended) saveGame(state);
  }
  requestAnimationFrame(frame);
}

attachInput(canvas, () => state);
drawFrame(ctx, state);
requestAnimationFrame(frame);

// A small handle for automated play-tests: read the state, click, press keys, advance time.
window.__game = {
  get state() { return state; },
  click: (x, y) => clickAt(state, x, y),
  key: (k) => keyDown(state, k),
  step: (seconds) => {
    for (let i = 0; i < Math.round(seconds * 20); i++) update(0.05);
    drawFrame(ctx, state);
  },
  hotspots: HOTSPOTS,
  layout: { room: ROOM, slot: slotRect },
  ready: true,
};
