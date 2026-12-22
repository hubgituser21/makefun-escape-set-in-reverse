// The camera: it stands back to show the whole room, and leans in to the safe, the door or the
// dawn when one of them is being worked on, so the thing in question fills the free half.

import { ROOM } from './layout.js';

const WHOLE = { s: 1, x: 0, y: 0 };
/** s: enlargement; x, y: the room point that lands in the picture's top-left corner. */
const VIEWS = {
  keypad: { s: 1.62, x: 0, y: ROOM.h - ROOM.h / 1.62 },
  dial: { s: 1.42, x: ROOM.w - ROOM.w / 1.42, y: 12 },
  ending: { s: 1.3, x: ROOM.w - ROOM.w / 1.3, y: 80 },
};

export function targetView(state) {
  return VIEWS[state.overlay?.kind] ?? WHOLE;
}

/** Glides the camera toward its target; a frozen (staged) picture jumps straight there. */
export function updateCamera(state, dt) {
  const to = targetView(state);
  const c = (state.camera ??= { ...WHOLE });
  const k = state.frozen ? 1 : Math.min(1, dt * 7);
  for (const p of ['s', 'x', 'y']) {
    c[p] += (to[p] - c[p]) * k;
    if (Math.abs(to[p] - c[p]) < 0.002) c[p] = to[p];
  }
}

export function applyCamera(ctx, state) {
  const c = state.camera ?? WHOLE;
  ctx.scale(c.s, c.s);
  ctx.translate(-c.x, -c.y);
}

/** Room point -> picture point (both in room units), through the current camera. */
export function throughCamera(state, x, y) {
  const c = state.camera ?? WHOLE;
  return { x: (x - c.x) * c.s, y: (y - c.y) * c.s };
}
