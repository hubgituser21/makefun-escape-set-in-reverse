// Close-up views drawn over the room (keypad, mirror, press bed, proof, letter dial, journal, ending).
// This module opens and closes them and routes drawing, clicks and keys to the one that is open.

import { CARD } from './layout.js';
import { font, roundRect, SERIF, SANS } from './text.js';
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

/** The shared card every close-up sits on: a dark printed sheet with a title strip and a close button. */
export function drawCard(ctx, title, subtitle, card = CARD, closable = true) {
  ctx.fillStyle = card !== CARD ? 'rgba(6,4,2,0.06)' : closable ? 'rgba(6,4,2,0.5)' : 'rgba(6,4,2,0.2)';
  ctx.fillRect(0, 0, 916, 526);
  const CLOSE = closeRect(card);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = closable ? '#1e1610' : 'rgba(30,22,16,0.94)';
  roundRect(ctx, card.x, card.y, card.w, card.h, 14);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  roundRect(ctx, card.x, card.y, card.w, card.h, 14);
  ctx.stroke();
  ctx.fillStyle = '#f1d38a';
  font(ctx, 26, 'bold', SERIF);
  ctx.fillText(title, card.x + 24, card.y + 40);
  if (subtitle) {
    ctx.fillStyle = '#b9a580';
    font(ctx, 14, 'normal', SANS);
    ctx.fillText(subtitle, card.x + 24, card.y + 62);
  }
  if (!closable) return;
  ctx.fillStyle = '#3a2a1a';
  roundRect(ctx, CLOSE.x, CLOSE.y, CLOSE.w, CLOSE.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#f1d38a';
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
  ctx.fillStyle = opts.fill ?? '#3a2a1a';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = opts.stroke ?? '#c9a14a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = opts.color ?? '#f1d38a';
  font(ctx, opts.size ?? 18, 'bold', SANS);
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + (opts.size ?? 18) * 0.35);
  ctx.textAlign = 'left';
  return { x, y, w, h };
}

export function hit(r, x, y) {
  return r && x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
}
