// Lock 2: the paper safe's 4-digit keypad. Mouse or number keys; Enter tries, Backspace erases.

import { CARD } from './layout.js';
import { font, fitText, roundRect, SANS, TYPE, SERIF, drawMirroredText } from './text.js';
import { drawCard, drawButton, hit } from './overlays.js';
import { solve, countTry, say } from './state.js';
import { remember } from './foreman.js';
import { hasItem } from './inventory.js';
import { stickLine, codeString } from './clues.js';
import { sfx } from './audio.js';
import { thump } from './feedback-fx.js';

const PAD = { x: CARD.x + 470, y: CARD.y + 90, key: 78, gap: 12 };
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];

function keyRect(i) {
  const c = i % 3;
  const r = Math.floor(i / 3);
  return { x: PAD.x + 60 + c * (PAD.key + PAD.gap), y: PAD.y + 96 + r * (60 + PAD.gap), w: PAD.key, h: 60 };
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
    drawCard(ctx, 'PAPER SAFE · KEYPAD', 'Lock 2 of 3 — four digits. Type them, or press the brass keys.');
    // lamp light pooled on the wall behind the safe
    const glow = ctx.createRadialGradient(700, 300, 20, 700, 300, 380);
    glow.addColorStop(0, 'rgba(255,190,100,0.22)');
    glow.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(CARD.x + 2, CARD.y + 70, CARD.w - 4, CARD.h - 72);
    drawClueColumn(ctx, state, o);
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

const LX = CARD.x + 24;
const LW = 404;

function digitTiles(ctx, x, y, digits, colourOf) {
  for (let i = 0; i < 4; i++) {
    const d = digits[i];
    const c = colourOf(i, d);
    ctx.fillStyle = c.bg;
    roundRect(ctx, x + i * 58, y, 50, 50, 6);
    ctx.fill();
    ctx.strokeStyle = c.edge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = c.fg;
    font(ctx, 32, 'bold', TYPE);
    ctx.textAlign = 'center';
    ctx.fillText(d === undefined ? '·' : String(d), x + i * 58 + 25, y + 36);
    ctx.textAlign = 'left';
  }
}

/** Left: the clue as it hangs, the clue in the glass, and what you have typed set against it. */
function drawClueColumn(ctx, state, o) {
  const read = hasItem(state, 'mirror') || state.flags.mirrorRead;
  ctx.fillStyle = '#b9a580';
  font(ctx, 14, 'bold', SANS);
  ctx.fillText('THE WALL SAYS — SET BACKWARDS', LX, CARD.y + 100);
  ctx.fillStyle = '#8f949c';
  roundRect(ctx, LX, CARD.y + 110, LW, 48, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(LX + 6, CARD.y + 114, LW - 12, 3);
  ctx.fillStyle = '#16171a';
  font(ctx, 20, 'bold', TYPE);
  drawMirroredText(ctx, stickLine(state), LX + LW / 2, CARD.y + 142);
  // the hand mirror held under it
  const mx = LX + LW / 2;
  const my = CARD.y + 214;
  ctx.fillStyle = '#7a5a2a';
  roundRect(ctx, mx + 150, my + 10, 70, 16, 6);
  ctx.fill();
  ctx.fillStyle = '#c9a14a';
  ctx.beginPath();
  ctx.ellipse(mx, my, 192, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  const glass = ctx.createLinearGradient(mx, my - 40, mx, my + 40);
  glass.addColorStop(0, '#e4f3ff');
  glass.addColorStop(1, '#7896ad');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.ellipse(mx, my, 182, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'center';
  if (read) {
    ctx.fillStyle = '#10202c';
    fitText(ctx, stickLine(state), mx, my + 7, 330, 20, 'bold', TYPE);
  } else {
    ctx.fillStyle = 'rgba(16,32,44,0.6)';
    font(ctx, 16, 'italic', SERIF);
    ctx.fillText('(no mirror in your hand yet)', mx, my + 6);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#b9a580';
  font(ctx, 14, 'bold', SANS);
  ctx.fillText('THE PRINTER’S MIRROR · THE RIGHT WAY ROUND', LX, CARD.y + 280);
  // the code the mirror gives, set against what is in the keypad
  const code = state.puzzle.code;
  const entry = o.result === 'open' ? code.join('') : o.entry ?? '';
  ctx.fillStyle = '#f1d38a';
  font(ctx, 15, 'bold', SANS);
  ctx.fillText('MIRROR READS', LX, CARD.y + 322);
  ctx.fillText('IN THE KEYPAD', LX, CARD.y + 386);
  digitTiles(ctx, LX + 168, CARD.y + 292, read ? code : [], () => ({ bg: '#efe2c4', edge: '#c9a14a', fg: '#8a1a12' }));
  digitTiles(ctx, LX + 168, CARD.y + 356, [...entry].map(Number), (i, d) => {
    if (d === undefined) return { bg: '#16110c', edge: '#4a3a26', fg: '#4a3a26' };
    if (!read) return { bg: '#2a2018', edge: '#c9a14a', fg: '#ffb24a' };
    return d === code[i] ? { bg: '#1e3a1e', edge: '#6ad06a', fg: '#9af09a' } : { bg: '#3a1a14', edge: '#e05a4a', fg: '#ff9a8a' };
  });
  ctx.fillStyle = o.result === 'wrong' ? '#ff7a6a' : '#a89878';
  font(ctx, 14, o.result === 'wrong' ? 'bold' : 'normal', SANS);
  const note = o.result === 'wrong' ? `${o.wrongEntry} was wrong — the red lamp flared. Read the glass again.`
    : o.result === 'open' ? 'Green lamp. The bolts draw back.' : read ? 'Type the numbers the glass shows.' : 'The wall line is unreadable as it hangs.';
  fitText(ctx, note, LX, CARD.y + 436, LW, 14, o.result === 'wrong' ? 'bold' : 'normal', SANS);
}

/** Right: the safe door itself, painted steel, rivets, an amber read-out, a lamp, brass keys. */
function drawSafeFace(ctx, state, o) {
  const shake = Math.sin(state.stamp * 60) * 8 * state.anim.shake;
  ctx.save();
  ctx.translate(shake, 0);
  const sx = PAD.x + 24;
  const sy = PAD.y - 6;
  const sw = 342;
  const sh = 392;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  roundRect(ctx, sx + 8, sy + 10, sw, sh, 16);
  ctx.fill();
  const steel = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
  steel.addColorStop(0, '#4f6a58');
  steel.addColorStop(0.5, '#3a5444');
  steel.addColorStop(1, '#22362a');
  ctx.fillStyle = steel;
  roundRect(ctx, sx, sy, sw, sh, 16);
  ctx.fill();
  ctx.strokeStyle = '#8fae94';
  ctx.lineWidth = 2;
  roundRect(ctx, sx + 8, sy + 8, sw - 16, sh - 16, 12);
  ctx.stroke();
  ctx.fillStyle = '#c8d8c8';
  for (const [rx, ry] of [[sx + 18, sy + 18], [sx + sw - 18, sy + 18], [sx + 18, sy + sh - 18], [sx + sw - 18, sy + sh - 18]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // read-out
  ctx.fillStyle = '#060a06';
  roundRect(ctx, PAD.x + 60, PAD.y + 18, 270, 60, 8);
  ctx.fill();
  const entry = o.entry ?? '';
  font(ctx, 42, 'bold', TYPE);
  ctx.textAlign = 'center';
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = o.result === 'open' ? '#5aff7a' : i < entry.length ? '#ffb24a' : '#3a2a10';
    const ch = o.result === 'open' ? state.puzzle.code[i] : entry[i] ?? '_';
    ctx.fillText(String(ch), PAD.x + 96 + i * 50, PAD.y + 63);
  }
  ctx.textAlign = 'left';
  const lampOn = o.result === 'open' ? '#5aff7a' : o.result === 'wrong' ? '#ff3a2a' : '#5a1a14';
  ctx.fillStyle = lampOn;
  ctx.beginPath();
  ctx.arc(PAD.x + 302, PAD.y + 48, 13, 0, Math.PI * 2);
  ctx.fill();
  if (o.result) {
    ctx.fillStyle = o.result === 'open' ? 'rgba(90,255,122,0.25)' : 'rgba(255,58,42,0.3)';
    ctx.beginPath();
    ctx.arc(PAD.x + 302, PAD.y + 48, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  // brass keys
  KEYS.forEach((k, i) => {
    const r = keyRect(i);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    roundRect(ctx, r.x + 3, r.y + 5, r.w, r.h, 26);
    ctx.fill();
    const brass = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    const base = k === 'OK' ? ['#9ad08a', '#3a6a2c'] : k === 'C' ? ['#e09a7a', '#7a2c1c'] : ['#f4d68a', '#9a7228'];
    brass.addColorStop(0, base[0]);
    brass.addColorStop(1, base[1]);
    ctx.fillStyle = brass;
    roundRect(ctx, r.x, r.y, r.w, r.h, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,250,220,0.7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#2a1a08';
    font(ctx, k.length > 1 ? 22 : 28, 'bold', SANS);
    ctx.textAlign = 'center';
    ctx.fillText(k, r.x + r.w / 2, r.y + r.h / 2 + 10);
    ctx.textAlign = 'left';
  });
  ctx.restore();
}
