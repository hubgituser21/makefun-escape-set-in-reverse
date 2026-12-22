// Newsprint, made by code: a warm sheet with fibres, flecks and tired edges. Painted once.

import { mulberry32 } from './seed.js';
import { SCREEN_W, SCREEN_H } from './layout.js';
import { PAPER, INK } from './inks.js';
import { SERIF, font } from './text.js';

let sheet = null;

function paintSheet() {
  const canvas = document.createElement('canvas');
  canvas.width = SCREEN_W;
  canvas.height = SCREEN_H;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(1931);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(90,66,30,0.10)' : 'rgba(255,248,220,0.16)';
    const len = 3 + rand() * 12;
    ctx.fillRect(rand() * SCREEN_W, rand() * SCREEN_H, len, 1);
  }
  const edge = ctx.createRadialGradient(SCREEN_W / 2, SCREEN_H / 2, 420, SCREEN_W / 2, SCREEN_H / 2, 780);
  edge.addColorStop(0, 'rgba(70,40,10,0)');
  edge.addColorStop(1, 'rgba(70,40,10,0.38)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  return canvas;
}

export function drawSheet(ctx) {
  sheet ??= paintSheet();
  ctx.drawImage(sheet, 0, 0);
}

/** A thick rule over a thin one, as under every masthead. */
export function doubleRule(ctx, x, y, w) {
  ctx.fillStyle = INK;
  ctx.fillRect(x, y, w, 3);
  ctx.fillRect(x, y + 5, w, 1);
}

/** Small-caps style column heading with a hairline under it. */
export function heading(ctx, text, x, y, w, size = 15) {
  ctx.fillStyle = INK;
  font(ctx, size, 'bold', SERIF);
  ctx.fillText(text, x, y);
  ctx.fillRect(x, y + 5, w, 1);
}

