// Feel: every click answers at once. A ring where you clicked, items that fly into their slot,
// a "SOLVED" stamp that floats up, and a thump that shakes the room when the press comes down.

import { ROOM_RECT, slotRect } from './layout.js';
import { font, SANS, roundRect } from './text.js';
import { drawItemIcon } from './item-icons.js';

const LIFE = { ring: 0.45, fly: 0.6, stamp: 1.4 };

export function addRing(state, x, y, color = 'rgba(255,214,120,') {
  state.fx.push({ kind: 'ring', x, y, color, t: 0 });
}

/** An item flies from the last click to its inventory slot. Screen coordinates. */
export function addFly(state, item, slotIndex) {
  const from = state.lastClick ?? { x: ROOM_RECT.x + ROOM_RECT.w / 2, y: ROOM_RECT.y + ROOM_RECT.h / 2 };
  const r = slotRect(slotIndex);
  state.fx.push({ kind: 'fly', item, x0: from.x, y0: from.y, x1: r.x + r.w / 2, y1: r.y + r.h / 2, t: 0 });
}

export function addStamp(state, text) {
  const from = state.lastClick ?? { x: ROOM_RECT.x + ROOM_RECT.w / 2, y: ROOM_RECT.y + 200 };
  state.fx.push({ kind: 'stamp', text, x: from.x, y: from.y, t: 0 });
}

export function thump(state, strength = 1) {
  state.anim.thump = Math.max(state.anim.thump ?? 0, strength);
}

export function updateFx(state, dt) {
  for (const f of state.fx) f.t += dt;
  state.fx = state.fx.filter((f) => f.t < LIFE[f.kind]);
  state.anim.thump = Math.max(0, (state.anim.thump ?? 0) - dt * 2.5);
}

/** The room's shake offset for this frame. */
export function shakeOffset(state) {
  const k = state.anim.thump ?? 0;
  if (k <= 0) return { x: 0, y: 0 };
  return { x: Math.sin(state.stamp * 90) * 5 * k, y: Math.cos(state.stamp * 70) * 4 * k };
}

/** Drawn last, over everything, in screen coordinates. */
export function drawFx(ctx, state) {
  for (const f of state.fx) {
    const p = f.t / LIFE[f.kind];
    if (f.kind === 'ring') {
      ctx.strokeStyle = `${f.color}${(1 - p) * 0.9})`;
      ctx.lineWidth = 3 * (1 - p) + 1;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 6 + p * 26, 0, Math.PI * 2);
      ctx.stroke();
    } else if (f.kind === 'fly') {
      const e = 1 - (1 - p) ** 3;
      const x = f.x0 + (f.x1 - f.x0) * e;
      const y = f.y0 + (f.y1 - f.y0) * e - Math.sin(p * Math.PI) * 80;
      drawItemIcon(ctx, f.item, x, y, 0.8 + 0.4 * Math.sin(p * Math.PI), state);
    } else if (f.kind === 'stamp') {
      const a = p < 0.8 ? 1 : (1 - p) / 0.2;
      const y = f.y - 20 - p * 50;
      font(ctx, 20, 'bold', SANS);
      const w = ctx.measureText(f.text).width + 24;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(f.x, y);
      ctx.rotate(-0.06);
      const s = p < 0.12 ? 1.6 - p * 5 : 1;
      ctx.scale(s, s);
      ctx.fillStyle = '#b22a20';
      roundRect(ctx, -w / 2, -18, w, 30, 6);
      ctx.fill();
      ctx.strokeStyle = '#ffe9b0';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fff3d8';
      ctx.textAlign = 'center';
      ctx.fillText(f.text, 0, 4);
      ctx.textAlign = 'left';
      ctx.restore();
    }
  }
}
