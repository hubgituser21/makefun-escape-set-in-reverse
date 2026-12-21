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
  if (!o || (o.entry ?? '').length < 4) return;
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
    drawCard(ctx, 'PAPER SAFE · KEYPAD', 'Lock 2 of 3 — four digits. Type them, or click the keys.');
    // left: what the wall says, read straight and in the mirror
    const lx = CARD.x + 24;
    ctx.fillStyle = '#2a2018';
    roundRect(ctx, lx, CARD.y + 90, 410, 360, 10);
    ctx.fill();
    ctx.fillStyle = '#b9a580';
    font(ctx, 14, 'bold', SANS);
    ctx.fillText('THE LINE ON THE WALL, AS IT HANGS', lx + 16, CARD.y + 118);
    ctx.fillStyle = '#9aa0a8';
    roundRect(ctx, lx + 16, CARD.y + 128, 378, 54, 6);
    ctx.fill();
    ctx.fillStyle = '#16171a';
    font(ctx, 20, 'bold', TYPE);
    drawMirroredText(ctx, stickLine(state), lx + 205, CARD.y + 163);
    ctx.fillStyle = '#b9a580';
    font(ctx, 14, 'bold', SANS);
    ctx.fillText('IN THE PRINTER’S MIRROR', lx + 16, CARD.y + 220);
    const mx = lx + 205;
    const my = CARD.y + 300;
    ctx.fillStyle = '#c9a14a';
    ctx.beginPath();
    ctx.ellipse(mx, my, 196, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    const glass = ctx.createLinearGradient(mx, my - 56, mx, my + 56);
    glass.addColorStop(0, '#dcefff');
    glass.addColorStop(1, '#6d8ea6');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.ellipse(mx, my, 186, 54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'center';
    if (hasItem(state, 'mirror') || state.flags.mirrorRead) {
      ctx.fillStyle = '#10202c';
      font(ctx, 19, 'bold', TYPE);
      ctx.fillText(stickLine(state), mx, my - 8);
      ctx.fillStyle = '#8a1a12';
      fitText(ctx, `MIRROR READS: ${codeString(state)}`, mx, my + 32, 320, 28, 'bold', TYPE);
    } else {
      ctx.fillStyle = 'rgba(16,32,44,0.6)';
      font(ctx, 16, 'italic', SERIF);
      ctx.fillText('(you have no mirror yet)', mx, my + 6);
    }
    ctx.textAlign = 'left';
    // right: the keypad itself
    const shake = Math.sin(state.stamp * 60) * 8 * state.anim.shake;
    ctx.save();
    ctx.translate(shake, 0);
    ctx.fillStyle = '#2a332a';
    roundRect(ctx, PAD.x + 30, PAD.y, 330, 380, 14);
    ctx.fill();
    ctx.fillStyle = '#0a120a';
    roundRect(ctx, PAD.x + 60, PAD.y + 18, 270, 60, 8);
    ctx.fill();
    const entry = o.entry ?? '';
    font(ctx, 44, 'bold', TYPE);
    ctx.textAlign = 'center';
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = o.result === 'open' ? '#5aff7a' : i < entry.length ? '#ffb24a' : '#3a2a10';
      const ch = o.result === 'open' ? state.puzzle.code[i] : entry[i] ?? '_';
      ctx.fillText(String(ch), PAD.x + 104 + i * 60, PAD.y + 64);
    }
    ctx.textAlign = 'left';
    KEYS.forEach((k, i) => {
      const r = keyRect(i);
      drawButton(ctx, k, r.x, r.y, r.w, r.h, {
        fill: k === 'OK' ? '#2c5a2c' : k === 'C' ? '#5a2c2c' : '#6a5326',
        stroke: '#f2d688',
        color: '#fff3d8',
        size: 26,
      });
    });
    ctx.restore();
    if (o.result === 'wrong') {
      ctx.fillStyle = '#ff6a5a';
      font(ctx, 16, 'bold', SANS);
      ctx.fillText(`${o.wrongEntry} was wrong. Read the wall again.`, PAD.x + 60, CARD.y + CARD.h - 14);
    }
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
