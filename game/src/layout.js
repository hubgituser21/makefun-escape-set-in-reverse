// Screen layout: one fixed 1280x800 canvas, split into the banner, the room, the status panel,
// the inventory bar, the next-move box and the content bar. Every module draws inside these boxes.

export const SCREEN_W = 1280;
export const SCREEN_H = 800;

export const BANNER = { x: 0, y: 0, w: 1280, h: 80 };
export const ROOM = { x: 12, y: 88, w: 916, h: 526 };
export const PANEL = { x: 940, y: 88, w: 328, h: 526 };
export const INVENTORY = { x: 12, y: 622, w: 640, h: 128 };
export const NEXT_MOVES = { x: 664, y: 622, w: 604, h: 128 };
export const CONTENT_BAR = { x: 0, y: 758, w: 1280, h: 42 };

export const SLOT_COUNT = 6;
export const SLOT = { size: 88, gap: 10, x0: INVENTORY.x + 12, y0: INVENTORY.y + 30 };

export function slotRect(i) {
  return { x: SLOT.x0 + i * (SLOT.size + SLOT.gap), y: SLOT.y0, w: SLOT.size, h: SLOT.size };
}

export function inside(r, x, y) {
  return x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
}

/** Converts a screen point to room-local coordinates (the room is drawn translated by ROOM.x, ROOM.y). */
export function toRoom(x, y) {
  return { x: x - ROOM.x, y: y - ROOM.y };
}

/** The overlay card used by every close-up (keypad, mirror, press, dial, journal, ending), in room-local coords. */
export const CARD = { x: 40, y: 26, w: 836, h: 474 };
