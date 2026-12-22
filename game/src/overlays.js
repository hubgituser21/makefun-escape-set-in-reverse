// Close-up views drawn over the room (keypad, mirror, press bed, proof, letter dial, journal, ending).
// This module opens and closes them and routes drawing, clicks and keys to the one that is open.

import { CARD } from './layout.js';
import { font, fitText, roundRect, SERIF, SANS } from './text.js';
import { INK, FADED } from './inks.js';
import { sfx } from './audio.js';
import * as keypad from './locks-keypad.js';
import * as mirror from './mirror-reader.js';
import * as press from './press-proof.js';
import * as dial from './locks-letter-dial.js';
import * as journal from './journal.js';
import * as endings from './endings.js';

let viewTable = null;

/** Built on first use: the view modules import this one back, so the table cannot be made at load time. */
function views() {
  viewTable ??= {
    keypad: keypad.keypadView,
    mirror: mirror.mirrorView,
    press: press.pressView,
    proof: press.proofView,
    dial: dial.dialView,
    journal: journal.journalView,
    ending: endings.endingView,
  };
  return viewTable;
}

export function openOverlay(state, kind, data = {}) {
  state.overlay = { kind, ...data, openedAt: state.elapsed };
  const view = views()[kind];
  if (view.open) view.open(state);
  sfx('page');
}

export function closeOverlay(state) {
  if (!state.overlay || state.overlay.kind === 'ending') return;
  state.overlay = null;
  sfx('tick');
}

/** Close-ups that sit to one side (keypad, dial, ending) name their own card, so the room stays in view. */
function cardOf(kind) {
  return views()[kind]?.card ?? CARD;
}
const closeRect = (card) => ({ x: card.x + card.w - 46, y: card.y + 10, w: 36, h: 36 });

/** The shared card every close-up sits on: a sheet of newsprint with a headline and a close button. */
export function drawCard(ctx, title, subtitle, card = CARD, closable = true) {
  if (card === CARD) {
    ctx.fillStyle = 'rgba(8,6,4,0.55)';
    ctx.fillRect(0, 0, 916, 526);
  }
  const CLOSE = closeRect(card);
  ctx.fillStyle = 'rgba(5,6,8,0.6)';
  ctx.fillRect(card.x + 6, card.y + 7, card.w, card.h);
  ctx.fillStyle = '#e2d2a8';
  ctx.fillRect(card.x, card.y, card.w, card.h);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(card.x + 6, card.y + 6, card.w - 12, card.h - 12);
  ctx.fillStyle = INK;
  fitText(ctx, title, card.x + 22, card.y + 41, card.w - (closable ? 82 : 44), 28, 'bold', SERIF);
  if (subtitle) {
    ctx.fillStyle = FADED;
    fitText(ctx, subtitle, card.x + 22, card.y + 62, card.w - 44, 15, 'italic', SERIF);
  }
  if (!closable) return;
  ctx.fillStyle = INK;
  ctx.fillRect(CLOSE.x, CLOSE.y, CLOSE.w, CLOSE.h);
  ctx.strokeStyle = '#f6e6be';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(CLOSE.x + 11, CLOSE.y + 11); ctx.lineTo(CLOSE.x + 25, CLOSE.y + 25);
  ctx.moveTo(CLOSE.x + 25, CLOSE.y + 11); ctx.lineTo(CLOSE.x + 11, CLOSE.y + 25);
  ctx.stroke();
}

export function drawOverlay(ctx, state) {
  if (!state.overlay) return;
  views()[state.overlay.kind].draw(ctx, state);
}

/** Room-local click inside an open overlay. Clicking outside the card, or on ✕, closes it. */
export function overlayClick(state, x, y) {
  const o = state.overlay;
  if (!o) return false;
  const card = cardOf(o.kind);
  const CLOSE = closeRect(card);
  const inCard = x >= card.x && y >= card.y && x < card.x + card.w && y < card.y + card.h;
  const onClose = x >= CLOSE.x && y >= CLOSE.y && x < CLOSE.x + CLOSE.w && y < CLOSE.y + CLOSE.h;
  if (o.kind !== 'ending' && (!inCard || onClose)) {
    closeOverlay(state);
    return true;
  }
  const view = views()[o.kind];
  if (view.click) view.click(state, x, y);
  return true;
}

export function overlayKey(state, key) {
  const o = state.overlay;
  if (!o) return false;
  if (key === 'Escape') {
    closeOverlay(state);
    return true;
  }
  const view = views()[o.kind];
  return view.key ? view.key(state, key) === true : false;
}

/** A labelled button used by the close-ups; returns its rect for hit-testing. */
export function drawButton(ctx, label, x, y, w, h, opts = {}) {
  ctx.fillStyle = opts.fill ?? INK;
  roundRect(ctx, x, y, w, h, 3);
  ctx.fill();
  ctx.strokeStyle = opts.stroke ?? INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = opts.color ?? '#f6e6be';
  font(ctx, opts.size ?? 18, 'bold', SANS);
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + (opts.size ?? 18) * 0.35);
  ctx.textAlign = 'left';
  return { x, y, w, h };
}

export function hit(r, x, y) {
  return r && x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
}
