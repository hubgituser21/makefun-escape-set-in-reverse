// Screen layout: one fixed 1280x800 page, laid out like a newspaper. The room is the big press
// photograph, the masthead runs over it, the night's facts run down one column beside it, and the
// inventory and next moves run along the foot. Every module draws inside these boxes.

export const SCREEN_W = 1280;
export const SCREEN_H = 800;

export const BANNER = { x: 0, y: 0, w: 1280, h: 66 };

/** The room keeps its own 916x526 coordinates; `s` is how much larger it is printed on the page. */
export const ROOM = { x: 8, y: 72, w: 916, h: 526, s: 1.18 };
export const ROOM_RECT = { x: ROOM.x, y: ROOM.y, w: Math.round(ROOM.w * ROOM.s), h: Math.round(ROOM.h * ROOM.s) };

const RIGHT = ROOM_RECT.x + ROOM_RECT.w;
const FOOT = ROOM_RECT.y + ROOM_RECT.h;
export const PANEL = { x: RIGHT + 8, y: ROOM.y, w: SCREEN_W - RIGHT - 16, h: ROOM_RECT.h };
export const INVENTORY = { x: 8, y: FOOT + 6, w: 566, h: 70 };
export const NEXT_MOVES = { x: 584, y: FOOT + 6, w: 688, h: 70 };
export const CONTENT_BAR = { x: 0, y: 773, w: 1280, h: 27 };

export const SLOT_COUNT = 6;
export const SLOT = { size: 66, gap: 6, x0: INVENTORY.x + 138, y0: INVENTORY.y + 2 };

export function slotRect(i) {
  return { x: SLOT.x0 + i * (SLOT.size + SLOT.gap), y: SLOT.y0, w: SLOT.size, h: SLOT.size };
}

export function inside(r, x, y) {
  return x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
}

/** Converts a screen point to room-local coordinates. */
export function toRoom(x, y) {
  return { x: (x - ROOM.x) / ROOM.s, y: (y - ROOM.y) / ROOM.s };
}

/** The overlay card used by the full close-ups (mirror, press, proof, journal), in room-local coords. */
export const CARD = { x: 40, y: 26, w: 836, h: 474 };
