// Lock 3: the door's letter dial, five brass rings A–Z. Click the arrows or type letters;
// ←/→ pick a ring, ↑/↓ turn it, Enter tries the handle. The answer is the proof's word, set in reverse.

import { font, fitText, roundRect, SANS, TYPE, SERIF, drawWrapped } from './text.js';
import { drawCard, drawButton, hit } from './overlays.js';
import { solve, countTry, say } from './state.js';
import { remember, speak } from './foreman.js';
import { hasItem } from './inventory.js';
import { drawItemIcon } from './item-icons.js';
import { sfx } from './audio.js';
import { thump } from './feedback-fx.js';

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
/** The dial sits on the left half, so the door itself stays in view on the right. */
const DC = { x: 10, y: 10, w: 450, h: 506 };
const X0 = DC.x + 24;
const RING = { x: X0 + 12, y: DC.y + 258, w: 70, h: 140, gap: 8 };

function ringRect(i) {
  return { x: RING.x + i * (RING.w + RING.gap), y: RING.y, w: RING.w, h: RING.h };
}
const upRect = (i) => ({ x: ringRect(i).x + 6, y: RING.y - 44, w: RING.w - 12, h: 34 });
const downRect = (i) => ({ x: ringRect(i).x + 6, y: RING.y + RING.h + 10, w: RING.w - 12, h: 34 });
const TRY = { x: X0 + 40, y: DC.y + DC.h - 56, w: DC.w - 128, h: 44 };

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
  card: DC,
  open(state) {
    if (!state.dial) state.dial = ['A', 'A', 'A', 'A', 'A'];
    state.overlay.sel = 0;
  },
  draw(ctx, state) {
    const o = state.overlay;
    // the door it belongs to, picked out in the room on the right
    ctx.save();
    ctx.strokeStyle = `rgba(255,214,120,${0.6 + 0.3 * Math.sin(state.stamp * 4)})`;
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(255,200,90,0.9)';
    ctx.shadowBlur = 16;
    roundRect(ctx, 714, 100, 104, 278, 8);
    ctx.stroke();
    ctx.restore();
    drawCard(ctx, 'THE DOOR · LETTER DIAL', 'Lock 3 of 3 — ← → pick a ring, ↑ ↓ turn it, Enter tries.', DC);
    // the proof, as a strip of newsprint
    const py = DC.y + 78;
    const pw = DC.w - 48;
    if (hasItem(state, 'proof')) {
      ctx.fillStyle = '#f3ead2';
      ctx.fillRect(X0, py, pw, 92);
      ctx.fillStyle = 'rgba(120,90,40,0.15)';
      for (let i = 0; i < 6; i++) ctx.fillRect(X0 + 12, py + 56 + i * 5, 130, 2);
      ctx.fillStyle = '#16110c';
      font(ctx, 20, 'bold', SERIF);
      ctx.fillText('SUARA SINAR', X0 + 12, py + 28);
      ctx.fillRect(X0 + 12, py + 35, 150, 2);
      fitText(ctx, 'THE DOOR KNOWS ONE WORD', X0 + 12, py + 50, 150, 10, 'bold', SERIF);
      ctx.fillStyle = '#b22a20';
      ctx.textAlign = 'center';
      fitText(ctx, state.puzzle.word, X0 + 286, py + 58, 210, 50, 'bold', TYPE);
      ctx.fillStyle = '#3a2a1a';
      font(ctx, 11, 'italic', SERIF);
      ctx.fillText('— and the door, like every line of type, is set backwards.', X0 + pw / 2, py + 84);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#2a2018';
      ctx.fillRect(X0, py, pw, 92);
      ctx.fillStyle = '#b9a580';
      font(ctx, 15, 'italic', SERIF);
      drawWrapped(ctx, 'No proof yet. The word for this door is set in the forme on the press bed.', X0 + 14, py + 36, pw - 28, 20);
    }
    if (o.result === 'forward' || (state.tries['dial-forward'] ?? 0) > 0) {
      ctx.fillStyle = '#ffcf6a';
      fitText(ctx, 'Right letters, wrong way. The type is set backwards — so is the way out.', X0, py + 116, pw, 15, 'bold', SANS);
    }
    // the rings
    const shake = Math.sin(state.stamp * 60) * 8 * state.anim.shake;
    ctx.save();
    ctx.translate(shake, 0);
    ctx.fillStyle = '#6a4a1a';
    roundRect(ctx, RING.x - 12, RING.y - 10, 5 * (RING.w + RING.gap) + 16, RING.h + 20, 12);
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
      font(ctx, 22, 'bold', TYPE);
      ctx.fillText(ALPHA[(idx + 25) % 26], r.x + r.w / 2, r.y + 32);
      ctx.fillText(ALPHA[(idx + 1) % 26], r.x + r.w / 2, r.y + r.h - 14);
      ctx.fillStyle = '#140c04';
      font(ctx, 50, 'bold', TYPE);
      ctx.fillText(letter, r.x + r.w / 2, r.y + r.h / 2 + 17);
      ctx.textAlign = 'left';
      if (o.sel === i) {
        ctx.strokeStyle = '#ffcf6a';
        ctx.lineWidth = 4;
        roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
        ctx.stroke();
      }
      drawButton(ctx, '▲', upRect(i).x, upRect(i).y, upRect(i).w, upRect(i).h, { size: 16 });
      drawButton(ctx, '▼', downRect(i).x, downRect(i).y, downRect(i).w, downRect(i).h, { size: 16 });
    });
    ctx.restore();
    const ok = o.result === 'open';
    drawButton(ctx, ok ? 'THE BOLT DRAWS BACK' : 'TRY THE HANDLE  ⏎', TRY.x, TRY.y, TRY.w, TRY.h, {
      fill: ok ? '#2c5a2c' : '#5a2c1a',
      size: 18,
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

