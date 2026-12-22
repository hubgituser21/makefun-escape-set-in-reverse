// Lock 2: the paper safe's 4-digit keypad. Mouse or number keys; Enter tries, Backspace erases.

import { font, fitText, roundRect, SANS, TYPE } from './text.js';
import { drawCard, drawButton, hit } from './overlays.js';
import { solve, countTry, say } from './state.js';
import { remember } from './foreman.js';
import { hasItem } from './inventory.js';
import { sfx } from './audio.js';
import { thump } from './feedback-fx.js';

/** The keypad sits on the right half, so the safe itself stays in view on the left. */
const KC = { x: 460, y: 10, w: 446, h: 506 };
const X0 = KC.x + 24;
const PAD = { x: X0, y: KC.y + 222, key: 104, kh: 44, gap: 9 };
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];

function keyRect(i) {
  const c = i % 3;
  const r = Math.floor(i / 3);
  return { x: PAD.x + 46 + c * (PAD.key + PAD.gap), y: PAD.y + 74 + r * (PAD.kh + PAD.gap), w: PAD.key, h: PAD.kh };
}

function press(state, k) {
  const o = state.overlay;
  if (state.flags.safeOpen) return;
  if (k === 'C') {
    o.entry = '';
    sfx('tick');
    return;
  }
  if (k === 'OK') {
    tryCode(state);
    return;
  }
  if ((o.entry ?? '').length >= 4) return;
  o.entry = (o.entry ?? '') + k;
  sfx('beep');
  if (o.entry.length === 4) setTimeout(() => state.overlay === o && tryCode(state), 220);
}

function tryCode(state) {
  const o = state.overlay;
  if (!o || o.result === 'open' || (o.entry ?? '').length < 4) return;
  state.moves += 1;
  if (o.entry === state.puzzle.code.join('')) {
    state.flags.safeOpen = true;
    state.animTargets.safe = 1;
    solve(state, 'safe');
    remember(state, 'open:safe');
    sfx('safe');
    thump(state, 0.6);
    o.result = 'open';
    say(state, 'The lamp goes green and the bolts draw back with a heavy clunk. The safe door swings open.');
    setTimeout(() => {
      if (state.overlay === o) state.overlay = null;
    }, 900);
  } else {
    countTry(state, 'keypad');
    remember(state, 'fail:keypad');
    sfx('buzz');
    state.anim.shake = 1;
    state.anim.flash = 1;
    o.result = 'wrong';
    o.wrongEntry = o.entry;
    o.entry = '';
    say(state, `${o.wrongEntry} — the red lamp flares and the safe stays shut.`);
  }
}

export const keypadView = {
  card: KC,
  open(state) {
    state.overlay.entry = '';
    if (hasItem(state, 'mirror') && !state.flags.mirrorRead) {
      state.flags.mirrorRead = true;
      solve(state, 'mirror');
      remember(state, 'read:mirror');
    }
  },
  draw(ctx, state) {
    const o = state.overlay;
    // the safe it belongs to, picked out in the room on the left
    ctx.save();
    ctx.strokeStyle = `rgba(255,214,120,${0.6 + 0.3 * Math.sin(state.stamp * 4)})`;
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(255,200,90,0.9)';
    ctx.shadowBlur = 16;
    roundRect(ctx, 14, 308, 166, 186, 10);
    ctx.stroke();
    ctx.restore();
    drawCard(ctx, 'PAPER SAFE · KEYPAD', 'Lock 2 of 3 — the four digits the mirror gives.', KC);
    drawClueRows(ctx, state, o);
    drawSafeFace(ctx, state, o);
  },
  click(state, x, y) {
    KEYS.forEach((k, i) => {
      if (hit(keyRect(i), x, y)) press(state, k);
    });
  },
  key(state, key) {
    if (/^[0-9]$/.test(key)) press(state, key);
    else if (key === 'Enter') press(state, 'OK');
    else if (key === 'Backspace') {
      state.overlay.entry = (state.overlay.entry ?? '').slice(0, -1);
      sfx('tick');
    } else return false;
    return true;
  },
};

function digitTiles(ctx, x, y, digits, colourOf) {
  for (let i = 0; i < 4; i++) {
    const d = digits[i];
    const c = colourOf(i, d);
    ctx.fillStyle = c.bg;
    roundRect(ctx, x + i * 54, y, 46, 46, 6);
    ctx.fill();
    ctx.strokeStyle = c.edge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = c.fg;
    font(ctx, 30, 'bold', TYPE);
    ctx.textAlign = 'center';
    ctx.fillText(d === undefined ? '·' : String(d), x + i * 54 + 23, y + 33);
    ctx.textAlign = 'left';
  }
}

/** The code the mirror gives, set against what is in the keypad, digit by digit. */
function drawClueRows(ctx, state, o) {
  const read = hasItem(state, 'mirror') || state.flags.mirrorRead;
  const code = state.puzzle.code;
  const entry = o.result === 'open' ? code.join('') : o.entry ?? '';
  ctx.fillStyle = '#f1d38a';
  font(ctx, 15, 'bold', SANS);
  ctx.fillText('MIRROR READS', X0, KC.y + 112);
  ctx.fillText('IN THE KEYPAD', X0, KC.y + 166);
  digitTiles(ctx, X0 + 170, KC.y + 82, read ? code : [], () => ({ bg: '#efe2c4', edge: '#c9a14a', fg: '#8a1a12' }));
  digitTiles(ctx, X0 + 170, KC.y + 136, [...entry].map(Number), (i, d) => {
    if (d === undefined) return { bg: '#16110c', edge: '#4a3a26', fg: '#4a3a26' };
    if (!read) return { bg: '#2a2018', edge: '#c9a14a', fg: '#ffb24a' };
    return d === code[i] ? { bg: '#1e3a1e', edge: '#6ad06a', fg: '#9af09a' } : { bg: '#3a1a14', edge: '#e05a4a', fg: '#ff9a8a' };
  });
  ctx.fillStyle = o.result === 'wrong' ? '#ff7a6a' : '#a89878';
  const note = o.result === 'wrong' ? `${o.wrongEntry} was wrong — the red lamp flared.`
    : o.result === 'open' ? 'Green lamp. The bolts draw back.' : read ? 'Type the numbers the glass shows.' : 'Hold the printer’s mirror to the wall line first.';
  fitText(ctx, note, X0, KC.y + 206, KC.w - 48, 14, o.result === 'wrong' ? 'bold' : 'normal', SANS);
}

/** The safe door itself, painted steel, rivets, an amber read-out, a lamp, brass keys. */
function drawSafeFace(ctx, state, o) {
  const shake = Math.sin(state.stamp * 60) * 8 * state.anim.shake;
  ctx.save();
  ctx.translate(shake, 0);
  const sx = PAD.x;
  const sy = PAD.y;
  const sw = KC.w - 48;
  const sh = KC.y + KC.h - 12 - sy;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRect(ctx, sx + 6, sy + 8, sw, sh, 14);
  ctx.fill();
  const steel = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
  steel.addColorStop(0, '#5a7a64');
  steel.addColorStop(0.5, '#3a5444');
  steel.addColorStop(1, '#22362a');
  ctx.fillStyle = steel;
  roundRect(ctx, sx, sy, sw, sh, 14);
  ctx.fill();
  ctx.strokeStyle = '#8fae94';
  ctx.lineWidth = 2;
  roundRect(ctx, sx + 7, sy + 7, sw - 14, sh - 14, 10);
  ctx.stroke();
  ctx.fillStyle = '#c8d8c8';
  for (const [rx, ry] of [[sx + 16, sy + 16], [sx + sw - 16, sy + 16], [sx + 16, sy + sh - 16], [sx + sw - 16, sy + sh - 16]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // read-out and lamp
  ctx.fillStyle = '#060a06';
  roundRect(ctx, sx + 46, sy + 16, sw - 92, 48, 8);
  ctx.fill();
  const entry = o.entry ?? '';
  font(ctx, 36, 'bold', TYPE);
  ctx.textAlign = 'center';
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = o.result === 'open' ? '#5aff7a' : i < entry.length ? '#ffb24a' : '#3a2a10';
    const ch = o.result === 'open' ? state.puzzle.code[i] : entry[i] ?? '_';
    ctx.fillText(String(ch), sx + 92 + i * 46, sy + 53);
  }
  ctx.textAlign = 'left';
  const lx = sx + sw - 72;
  ctx.fillStyle = o.result === 'open' ? '#5aff7a' : o.result === 'wrong' ? '#ff3a2a' : '#5a1a14';
  ctx.beginPath();
  ctx.arc(lx, sy + 40, 11, 0, Math.PI * 2);
  ctx.fill();
  if (o.result) {
    ctx.fillStyle = o.result === 'open' ? 'rgba(90,255,122,0.25)' : 'rgba(255,58,42,0.3)';
    ctx.beginPath();
    ctx.arc(lx, sy + 40, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  // brass keys
  KEYS.forEach((k, i) => {
    const r = keyRect(i);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    roundRect(ctx, r.x + 3, r.y + 4, r.w, r.h, 20);
    ctx.fill();
    const brassKey = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    const base = k === 'OK' ? ['#9ad08a', '#3a6a2c'] : k === 'C' ? ['#e09a7a', '#7a2c1c'] : ['#f4d68a', '#9a7228'];
    brassKey.addColorStop(0, base[0]);
    brassKey.addColorStop(1, base[1]);
    ctx.fillStyle = brassKey;
    roundRect(ctx, r.x, r.y, r.w, r.h, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,250,220,0.7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#2a1a08';
    font(ctx, k.length > 1 ? 20 : 26, 'bold', SANS);
    ctx.textAlign = 'center';
    ctx.fillText(k, r.x + r.w / 2, r.y + r.h / 2 + 9);
    ctx.textAlign = 'left';
  });
  ctx.restore();
}
