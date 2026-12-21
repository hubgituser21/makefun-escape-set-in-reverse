// Mouse and keyboard. Mouse: hotspots in the room, inventory slots, next-move rows, close-ups.
// Keys: 1–6 hold an item, H hint, J journal, L labels, M sound, A/B next move, Esc close/let go.

import { ROOM, inside, toRoom, slotRect, SLOT_COUNT, SCREEN_W, SCREEN_H } from './layout.js';
import { hotspotAt, activateHotspot } from './hotspots.js';
import { overlayClick, overlayKey, openOverlay } from './overlays.js';
import { selectSlot, combine, heldItem } from './inventory.js';
import { takeHint } from './hints.js';
import { availableMoves } from './next-moves.js';
import { MOVE_ROWS } from './ui-panels.js';
import { unlockAudio, toggleMute, sfx } from './audio.js';
import { say } from './state.js';
import { addRing } from './feedback-fx.js';

function canvasPoint(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * SCREEN_W, y: ((e.clientY - r.top) / r.height) * SCREEN_H };
}

/** Clicking slot i (or pressing its number): hold it, let go of it, or combine it with what is held. */
function useSlot(state, i) {
  const held = heldItem(state);
  const clicked = state.inv[i];
  if (held && clicked && i !== state.hand) combine(state, held, clicked);
  else selectSlot(state, i);
}

export function clickAt(state, x, y) {
  if (state.ended && state.overlay?.kind !== 'ending') return;
  state.lastClick = { x, y };
  addRing(state, x, y);
  // inventory slots
  for (let i = 0; i < SLOT_COUNT; i++) {
    if (inside(slotRect(i), x, y)) {
      useSlot(state, i);
      return;
    }
  }
  // next-move rows
  const moves = availableMoves(state);
  for (let i = 0; i < MOVE_ROWS.length; i++) {
    if (inside(MOVE_ROWS[i], x, y) && moves[i] && !state.overlay) {
      sfx('tick');
      moves[i].run(state);
      return;
    }
  }
  if (!inside(ROOM, x, y)) return;
  const p = toRoom(x, y);
  if (state.overlay) {
    overlayClick(state, p.x, p.y);
    return;
  }
  const h = hotspotAt(state, p.x, p.y);
  if (h) {
    state.touched[h.id] = true;
    sfx('tick');
    activateHotspot(state, h);
  } else if (heldItem(state)) {
    state.hand = -1;
    say(state, 'You put it back in your pocket.');
  }
}

export function keyDown(state, key) {
  if (overlayKey(state, key)) return;
  if (state.ended) return;
  if (/^[1-6]$/.test(key)) selectSlot(state, Number(key) - 1);
  else if (key === 'h' || key === 'H') takeHint(state);
  else if (key === 'j' || key === 'J') openOverlay(state, 'journal');
  else if (key === 'l' || key === 'L') state.showLabels = !state.showLabels;
  else if (key === 'm' || key === 'M') say(state, toggleMute() ? 'Sound off.' : 'Sound on.');
  else if (key === 'a' || key === 'A' || key === 'b' || key === 'B') {
    const m = availableMoves(state)[key.toLowerCase() === 'a' ? 0 : 1];
    if (m) m.run(state);
  } else if (key === 'Escape') state.hand = -1;
}

export function attachInput(canvas, getState) {
  canvas.addEventListener('mousemove', (e) => {
    const state = getState();
    const { x, y } = canvasPoint(canvas, e);
    let pointer = false;
    state.hover = null;
    if (!state.overlay && inside(ROOM, x, y)) {
      const p = toRoom(x, y);
      const h = hotspotAt(state, p.x, p.y);
      if (h) {
        state.hover = h.id;
        pointer = true;
      }
    }
    for (let i = 0; i < SLOT_COUNT; i++) if (inside(slotRect(i), x, y) && state.inv[i]) pointer = true;
    for (const r of MOVE_ROWS) if (inside(r, x, y)) pointer = true;
    canvas.classList.toggle('pointer', pointer || Boolean(state.overlay));
    canvas.classList.toggle('holding', Boolean(heldItem(state)));
  });
  canvas.addEventListener('mousedown', (e) => {
    unlockAudio();
    const { x, y } = canvasPoint(canvas, e);
    clickAt(getState(), x, y);
  });
  window.addEventListener('keydown', (e) => {
    unlockAudio();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    keyDown(getState(), e.key);
  });
}
