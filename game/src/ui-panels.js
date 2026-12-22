// The page around the picture: the masthead and its headline, the fact column (press timer, lock
// board, progress, Pak Darmo), the inventory slots, the next moves, the content line, the paper
// labels tied to things in the room, and the caption under the picture.

import { BANNER, PANEL, INVENTORY, NEXT_MOVES, CONTENT_BAR, SLOT_COUNT, slotRect, ROOM } from './layout.js';
import { font, roundRect, fitText, drawWrapped, wrapLines, formatClock, SERIF, SANS, TYPE } from './text.js';
import { timeLeft, LOCKS, PUZZLES, locksOpen, isSolved } from './state.js';
import { ITEMS, heldItem, itemName } from './inventory.js';
import { drawItemIcon } from './item-icons.js';
import { drawDarmoBox } from './foreman.js';
import { visibleHotspots } from './hotspots.js';
import { currentObjective, hintReady, secondsUntilHint } from './hints.js';
import { availableMoves } from './next-moves.js';
import { contentStats } from './content-stats.js';
import { PROOF } from './proof-record.js';
import { PAPER_LIGHT, INK, FADED, RED, GREEN } from './inks.js';
import { doubleRule } from './paper.js';

export function drawBanner(ctx) {
  // the paper's name, a red block with the last letters of it already set in reverse
  ctx.fillStyle = RED;
  ctx.fillRect(8, 8, 172, 48);
  ctx.fillStyle = '#fff1d6';
  font(ctx, 13, 'bold', SANS);
  ctx.fillText('SET IN', 18, 26);
  font(ctx, 28, 'bold', SERIF);
  ctx.fillText('REVERSE', 17, 50);
  ctx.save();
  ctx.translate(172, 26);
  ctx.scale(-1, 1);
  font(ctx, 13, 'bold', SANS);
  ctx.globalAlpha = 0.75;
  ctx.fillText('REVERSE', 0, 0);
  ctx.restore();
  ctx.fillStyle = INK;
  fitText(ctx, 'THE TYPE IS SET BACKWARDS. SO IS THE WAY OUT.', 192, 38, 1080, 41, 'bold', SERIF);
  ctx.fillStyle = FADED;
  fitText(ctx, 'Locked in a 1958 letterpress room: read the wall in a mirror, pull a proof, and dial the door before the press runs.', 194, 56, 1076, 16, 'italic', SERIF);
  doubleRule(ctx, 8, BANNER.h - 5, BANNER.w - 16);
}

function drawPadlockGlyph(ctx, x, y, open, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (open) ctx.arc(x + 12, y + 3, 6, Math.PI, 0);
  else ctx.arc(x + 8, y + 6, 6, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = color;
  roundRect(ctx, x, y + 6, 16, 13, 2);
  ctx.fill();
}

export function drawPanel(ctx, state) {
  const { x, w } = PANEL;
  let y = PANEL.y;
  // the press timer, white on red like a late notice
  const left = timeLeft(state);
  const late = left <= 0;
  ctx.fillStyle = RED;
  ctx.fillRect(x, y, w, 108);
  ctx.fillStyle = '#ffe3b8';
  fitText(ctx, late ? 'THE PRESS IS RUNNING' : 'GOES TO PRESS IN', x + 10, y + 20, w - 20, 15, 'bold', SANS);
  const pulse = left < 60 && !late ? 0.6 + 0.4 * Math.abs(Math.sin(state.stamp * 4)) : 1;
  ctx.fillStyle = `rgba(255,246,224,${pulse})`;
  fitText(ctx, late ? `+${formatClock(-left)}` : formatClock(left), x + 8, y + 66, w - 16, 54, 'bold', TYPE);
  ctx.fillStyle = '#ffe3b8';
  fitText(ctx, `MOVES ${state.moves} · FEWEST ${PROOF.fewestMoves}`, x + 10, y + 84, w - 20, 14, 'bold', SANS);
  fitText(ctx, `HINTS ${state.hintsUsed} · 23 DEC 1958`, x + 10, y + 101, w - 20, 13, 'bold', SANS);
  y += 130;
  // the lock board
  ctx.fillStyle = INK;
  fitText(ctx, `LOCKS ${locksOpen(state)} OF ${LOCKS.length} OPEN`, x, y, w, 19, 'bold', SERIF);
  ctx.fillRect(x, y + 5, w, 2);
  LOCKS.forEach((lock, i) => {
    const open = isSolved(state, lock.id);
    const ry = y + 12 + i * 36;
    drawPadlockGlyph(ctx, x + 3, ry + 5, open, open ? GREEN : RED);
    ctx.fillStyle = INK;
    fitText(ctx, lock.name, x + 28, ry + 14, w - 28, 14, 'bold', SANS);
    ctx.fillStyle = open ? GREEN : RED;
    font(ctx, 12, 'bold', SANS);
    ctx.fillText(open ? 'OPEN' : `LOCKED · ${lock.kind}`, x + 28, ry + 28);
    ctx.fillStyle = 'rgba(25,21,16,0.35)';
    ctx.fillRect(x, ry + 34, w, 1);
  });
  y += 146;
  // progress and the current objective
  ctx.fillStyle = INK;
  font(ctx, 19, 'bold', SERIF);
  ctx.fillText(`SOLVED ${state.solved.length} OF ${PUZZLES.length}`, x, y);
  for (let i = 0; i < PUZZLES.length; i++) {
    ctx.fillStyle = isSolved(state, PUZZLES[i].id) ? INK : 'rgba(25,21,16,0.18)';
    ctx.fillRect(x + i * 19.4, y + 8, 16, 9);
  }
  const obj = currentObjective(state);
  const done = !obj && state.ended;
  const now = obj ? PUZZLES.find((p) => p.id === obj.id).name : done ? 'Escaped, all 3 locks open' : 'Walk out the door';
  ctx.strokeStyle = done ? GREEN : INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 27, 13, 13);
  if (done) {
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 3, y + 33); ctx.lineTo(x + 7, y + 38); ctx.lineTo(x + 17, y + 23);
    ctx.stroke();
  }
  ctx.fillStyle = done ? GREEN : INK;
  font(ctx, 14, 'bold', SANS);
  drawWrapped(ctx, `${done ? 'DONE' : 'NOW'}: ${now}`, x + 21, y + 39, w - 20, 16, 2);
  y += 68;
  drawDarmoBox(ctx, state, x, y, w, PANEL.y + PANEL.h - y);
}

export function drawInventory(ctx, state) {
  const { x, y } = INVENTORY;
  const held = heldItem(state);
  ctx.fillStyle = INK;
  font(ctx, 19, 'bold', SERIF);
  ctx.fillText('INVENTORY', x, y + 18);
  font(ctx, 14, 'bold', SANS);
  ctx.fillStyle = held ? RED : FADED;
  ctx.fillText(held ? 'IN HAND:' : `${state.inv.length} of ${SLOT_COUNT} carried`, x, y + 38);
  font(ctx, 13, 'bold', SANS);
  drawWrapped(ctx, held ? itemName(state, held).toUpperCase() : 'Click one to hold it', x, y + 53, 130, 14, 2);
  for (let i = 0; i < SLOT_COUNT; i++) {
    const r = slotRect(i);
    const id = state.inv[i];
    const isHeld = i === state.hand && id;
    ctx.fillStyle = isHeld ? '#f6e2a4' : id ? PAPER_LIGHT : 'rgba(25,21,16,0.10)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = isHeld ? RED : INK;
    ctx.lineWidth = isHeld ? 4 : 1.5;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    if (id) drawItemIcon(ctx, id, r.x + r.w / 2 + 2, r.y + r.h / 2 + 2, 0.74, state);
    ctx.fillStyle = isHeld ? RED : FADED;
    font(ctx, 13, 'bold', SANS);
    ctx.fillText(String(i + 1), r.x + 5, r.y + 15);
  }
}

const MOVE_X = NEXT_MOVES.x + 104;
const MOVE_W = (NEXT_MOVES.w - 104 - 8) / 2;
export const MOVE_ROWS = [0, 1].map((i) => ({ x: MOVE_X + i * (MOVE_W + 8), y: NEXT_MOVES.y + 2, w: MOVE_W, h: 66 }));

export function drawNextMoves(ctx, state) {
  const { x, y } = NEXT_MOVES;
  ctx.fillStyle = INK;
  font(ctx, 19, 'bold', SERIF);
  ctx.fillText('NEXT', x, y + 18);
  ctx.fillText('MOVE', x, y + 37);
  const ready = hintReady(state);
  ctx.fillStyle = ready ? RED : FADED;
  font(ctx, 13, 'bold', SANS);
  ctx.fillText(ready ? 'H: HINT READY' : `H: hint in ${secondsUntilHint(state)}s`, x, y + 55);
  font(ctx, 11, 'bold', SANS);
  ctx.fillText('only when stuck', x, y + 68);
  availableMoves(state).forEach((m, i) => {
    const r = MOVE_ROWS[i];
    ctx.fillStyle = i === 0 ? INK : PAPER_LIGHT;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = RED;
    ctx.fillRect(r.x + 9, r.y + 13, 40, 40);
    ctx.fillStyle = '#fff3d8';
    font(ctx, 28, 'bold', SERIF);
    ctx.textAlign = 'center';
    ctx.fillText(i === 0 ? 'A' : 'B', r.x + 29, r.y + 43);
    ctx.textAlign = 'left';
    ctx.fillStyle = i === 0 ? '#ffe9b0' : INK;
    fitText(ctx, m.label, r.x + 60, r.y + 30, r.w - 68, 20, 'bold', SANS);
    ctx.fillStyle = i === 0 ? '#dcc79a' : FADED;
    fitText(ctx, m.effect(state), r.x + 60, r.y + 51, r.w - 68, 16, 'normal', SANS);
  });
}

export function drawContentBar(ctx) {
  const { x, y, w, h } = CONTENT_BAR;
  ctx.fillStyle = INK;
  ctx.fillRect(x, y, w, h);
  const text = contentStats().map(([n, label]) => `${n} ${label}`).join('  ·  ');
  ctx.fillStyle = '#ecdcb2';
  ctx.textAlign = 'center';
  fitText(ctx, text, w / 2, y + 19, w - 24, 17, 'bold', SANS);
  ctx.textAlign = 'left';
}

/** Paper labels on the room's hotspots ("LOOK Composing stick"), with lock tags and new-dots. Room-local. */
export function drawHotspotPills(ctx, state) {
  const held = heldItem(state);
  const H = 23;
  state.pillRects = [];
  for (const h of visibleHotspots(state)) {
    const hovered = state.hover === h.id;
    if (!hovered && !(state.showLabels && h.main)) continue;
    const verb = hovered && held ? 'USE' : h.verb(state);
    const name = hovered && held ? `${ITEMS[held].name} → ${h.name}` : h.name;
    font(ctx, 14, 'bold', SANS);
    const vw = ctx.measureText(verb).width + 12;
    const nw = ctx.measureText(name).width + 14;
    const open = h.lock && isSolved(state, h.lock);
    const tagW = h.lock ? (open ? 44 : 58) : 0;
    const total = vw + nw + tagW;
    const px = Math.max(4, Math.min(h.pill.x, 912 - total));
    const py = h.pill.y;
    state.pillRects.push({ id: h.id, x: px, y: py, w: total, h: H });
    if (h.anchor) drawLeader(ctx, px, py, total, H, h.anchor);
    ctx.fillStyle = 'rgba(5,8,10,0.55)';
    ctx.fillRect(px + 2.5, py + 3, total, H);
    ctx.fillStyle = hovered ? '#fff2c8' : PAPER_LIGHT;
    ctx.fillRect(px, py, total, H);
    ctx.fillStyle = hovered ? RED : INK;
    ctx.fillRect(px, py, vw, H);
    ctx.fillStyle = '#fff3d8';
    ctx.fillText(verb, px + 6, py + 16.5);
    ctx.fillStyle = INK;
    ctx.fillText(name, px + vw + 6, py + 16.5);
    if (h.lock) {
      ctx.fillStyle = open ? GREEN : RED;
      ctx.fillRect(px + vw + nw, py, tagW, H);
      ctx.fillStyle = '#fff3d8';
      font(ctx, 11.5, 'bold', SANS);
      ctx.fillText(open ? 'OPEN' : 'LOCKED', px + vw + nw + 6, py + 16);
    }
    if (!state.touched?.[h.id] && h.main) {
      ctx.fillStyle = RED;
      ctx.beginPath();
      ctx.arc(px + total, py, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** A thread from a label to the thing it names, ending in a pin on the thing. */
function drawLeader(ctx, x, y, w, h, a) {
  const nx = Math.max(x + 12, Math.min(a.x, x + w - 12));
  const ny = a.y < y ? y : a.y > y + h ? y + h : y + h / 2;
  if (a.x >= x && a.x <= x + w && a.y >= y && a.y <= y + h) return;
  ctx.strokeStyle = PAPER_LIGHT;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(nx, ny);
  ctx.lineTo(a.x, a.y);
  ctx.stroke();
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.arc(a.x, a.y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

/** The caption, set as a strip of newsprint along the foot of the picture, right of the safe's label. */
const CAPTION_X = 262;

export function drawCaption(ctx, state) {
  const text = state.caption?.text;
  if (!text || state.overlay) return;
  font(ctx, 14.5, 'italic', SERIF);
  const w = ROOM.w - CAPTION_X;
  const lines = wrapLines(ctx, text, w - 24).slice(0, 2);
  const h = 8 + lines.length * 17;
  ctx.fillStyle = 'rgba(235,220,180,0.95)';
  ctx.fillRect(CAPTION_X, ROOM.h - h, w, h);
  ctx.fillStyle = INK;
  lines.forEach((line, i) => ctx.fillText(line, CAPTION_X + 12, ROOM.h - h + 16.5 + i * 17));
}
