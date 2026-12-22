// Lock 3: the door's letter dial, five brass rings A–Z. Click the arrows or type letters;
// ←/→ pick a ring, ↑/↓ turn it, Enter tries the handle. The answer is the proof's word, set in reverse.

import { CARD } from './layout.js';
import { font, fitText, roundRect, SANS, TYPE, SERIF, drawWrapped } from './text.js';
import { drawCard, drawButton, hit } from './overlays.js';
import { solve, countTry, say } from './state.js';
import { remember, speak } from './foreman.js';
import { hasItem } from './inventory.js';
import { drawItemIcon } from './item-icons.js';
import { sfx } from './audio.js';
import { thump } from './feedback-fx.js';

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const RING = { x: CARD.x + 360, y: CARD.y + 150, w: 84, h: 180, gap: 8 };

function ringRect(i) {
  return { x: RING.x + i * (RING.w + RING.gap), y: RING.y, w: RING.w, h: RING.h };
}
const upRect = (i) => ({ x: ringRect(i).x + 10, y: RING.y - 52, w: RING.w - 20, h: 42 });
const downRect = (i) => ({ x: ringRect(i).x + 10, y: RING.y + RING.h + 10, w: RING.w - 20, h: 42 });
const TRY = { x: RING.x + 70, y: RING.y + RING.h + 66, w: 320, h: 50 };

function turn(state, i, step) {
  const cur = ALPHA.indexOf(state.dial[i]);
  state.dial[i] = ALPHA[(cur + step + 26) % 26];
  state.overlay.sel = i;
  state.overlay.result = null;
  sfx('ratchet');
}

function tryDoor(state) {
  const entry = state.dial.join('');
  const o = state.overlay;
  if (o.result === 'open') return;
  state.moves += 1;
  if (entry === state.puzzle.reversed) {
    state.flags.doorOpen = true;
    state.animTargets.door = 1;
    solve(state, 'door');
    remember(state, 'open:door');
    sfx('unlock');
    setTimeout(() => sfx('door'), 200);
    thump(state, 0.5);
    o.result = 'open';
    say(state, `${entry}. The rings click home, the bolt draws back, and cold dawn air comes under the door.`);
    setTimeout(() => {
      if (state.overlay === o) state.overlay = null;
    }, 1100);
    return;
  }
  sfx('buzz');
  state.anim.shake = 1;
  if (entry === state.puzzle.word) {
    countTry(state, 'dial-forward');
    remember(state, 'fail:dial-forward');
    o.result = 'forward';
    say(state, `${entry} — the rings catch, almost… and slip back. Right letters. Wrong direction.`);
  } else {
    countTry(state, 'dial');
    remember(state, 'fail:dial');
    o.result = 'wrong';
    say(state, `${entry} — the handle will not move.`);
  }
}

export const dialView = {
  open(state) {
    if (!state.dial) state.dial = ['A', 'A', 'A', 'A', 'A'];
    state.overlay.sel = 0;
  },
  draw(ctx, state) {
    const o = state.overlay;
    drawCard(ctx, 'THE DOOR · LETTER DIAL', 'Lock 3 of 3 — five brass rings of lead letters. ← → pick a ring, ↑ ↓ or type a letter, Enter tries.');
    // left: the proof, if you have it
    const lx = CARD.x + 24;
    ctx.fillStyle = '#2a2018';
    roundRect(ctx, lx, CARD.y + 84, 300, 370, 10);
    ctx.fill();
    if (hasItem(state, 'proof')) {
      ctx.fillStyle = '#f3ead2';
      ctx.fillRect(lx + 20, CARD.y + 100, 260, 200);
      ctx.fillStyle = '#16110c';
      ctx.textAlign = 'center';
      font(ctx, 24, 'bold', SERIF);
      ctx.fillText('SUARA SINAR', lx + 150, CARD.y + 132);
      ctx.fillRect(lx + 32, CARD.y + 140, 236, 2);
      fitText(ctx, 'THE PRESS ROOM DOOR KNOWS ONE WORD', lx + 150, CARD.y + 162, 236, 12, 'bold', SERIF);
      ctx.fillStyle = '#b22a20';
      font(ctx, 48, 'bold', TYPE);
      ctx.fillText(state.puzzle.word, lx + 150, CARD.y + 220);
      ctx.fillStyle = '#3a2a1a';
      font(ctx, 11, 'italic', SERIF);
      ctx.fillText('— and the door, like every line', lx + 150, CARD.y + 248);
      ctx.fillText('of type, is set backwards.', lx + 150, CARD.y + 263);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f1d38a';
      font(ctx, 15, 'bold', SANS);
      ctx.fillText('YOUR PROOF', lx + 20, CARD.y + 326);
    } else {
      drawItemIcon(ctx, 'paper', lx + 150, CARD.y + 190, 2, state);
      ctx.fillStyle = '#b9a580';
      font(ctx, 16, 'italic', SERIF);
      drawWrapped(ctx, 'No proof yet. The word for this door is set in the forme on the press bed.', lx + 20, CARD.y + 300, 260, 21);
    }
    if (o.result === 'forward' || (state.tries['dial-forward'] ?? 0) > 0) {
      ctx.fillStyle = '#ffcf6a';
      font(ctx, 16, 'bold', SANS);
      drawWrapped(ctx, 'Right letters, wrong way. The type is set backwards — so is the way out.', lx + 20, CARD.y + 360, 260, 21);
    }
    // the rings
    const shake = Math.sin(state.stamp * 60) * 8 * state.anim.shake;
    ctx.save();
    ctx.translate(shake, 0);
    ctx.fillStyle = '#6a4a1a';
    roundRect(ctx, RING.x - 18, RING.y - 14, 5 * (RING.w + RING.gap) + 28, RING.h + 28, 14);
    ctx.fill();
    state.dial.forEach((letter, i) => {
      const r = ringRect(i);
      const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
      g.addColorStop(0, '#2a1a08');
      g.addColorStop(0.5, '#f2d688');
      g.addColorStop(1, '#2a1a08');
      ctx.fillStyle = g;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      const idx = ALPHA.indexOf(letter);
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(30,20,8,0.45)';
      font(ctx, 26, 'bold', TYPE);
      ctx.fillText(ALPHA[(idx + 25) % 26], r.x + r.w / 2, r.y + 44);
      ctx.fillText(ALPHA[(idx + 1) % 26], r.x + r.w / 2, r.y + r.h - 22);
      ctx.fillStyle = '#140c04';
      font(ctx, 58, 'bold', TYPE);
      ctx.fillText(letter, r.x + r.w / 2, r.y + r.h / 2 + 20);
      ctx.textAlign = 'left';
      if (o.sel === i) {
        ctx.strokeStyle = '#ffcf6a';
        ctx.lineWidth = 4;
        roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
        ctx.stroke();
      }
      drawButton(ctx, '▲', upRect(i).x, upRect(i).y, upRect(i).w, upRect(i).h, { size: 18 });
      drawButton(ctx, '▼', downRect(i).x, downRect(i).y, downRect(i).w, downRect(i).h, { size: 18 });
    });
    ctx.restore();
    const ok = o.result === 'open';
    drawButton(ctx, ok ? 'THE BOLT DRAWS BACK' : 'TRY THE HANDLE  ⏎', TRY.x, TRY.y, TRY.w, TRY.h, {
      fill: ok ? '#2c5a2c' : '#5a2c1a',
      size: 20,
    });
  },
  click(state, x, y) {
    for (let i = 0; i < 5; i++) {
      if (hit(upRect(i), x, y)) return turn(state, i, -1);
      if (hit(downRect(i), x, y)) return turn(state, i, 1);
      if (hit(ringRect(i), x, y)) {
        state.overlay.sel = i;
        return turn(state, i, 1);
      }
    }
    if (hit(TRY, x, y)) tryDoor(state);
    return undefined;
  },
  key(state, key) {
    const o = state.overlay;
    if (key === 'ArrowLeft') o.sel = (o.sel + 4) % 5;
    else if (key === 'ArrowRight') o.sel = (o.sel + 1) % 5;
    else if (key === 'ArrowUp') turn(state, o.sel, -1);
    else if (key === 'ArrowDown') turn(state, o.sel, 1);
    else if (key === 'Enter') tryDoor(state);
    else if (/^[a-zA-Z]$/.test(key)) {
      state.dial[o.sel] = key.toUpperCase();
      sfx('ratchet');
      o.result = null;
      o.sel = Math.min(4, o.sel + 1);
    } else return false;
    return true;
  },
};

