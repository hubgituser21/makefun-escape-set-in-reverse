// Everything around the room: the slogan banner, the press timer, the lock board, progress,
// Pak Darmo's box, the inventory slots, the next-move box, the content bar, the hotspot labels
// and the caption line.

import { BANNER, PANEL, INVENTORY, NEXT_MOVES, CONTENT_BAR, SLOT_COUNT, slotRect, ROOM } from './layout.js';
import { font, roundRect, fitText, drawWrapped, formatClock, SERIF, SANS, TYPE } from './text.js';
import { timeLeft, LOCKS, PUZZLES, locksOpen, isSolved } from './state.js';
import { ITEMS, heldItem, itemName } from './inventory.js';
import { drawItemIcon } from './item-icons.js';
import { drawDarmoBox } from './foreman.js';
import { visibleHotspots } from './hotspots.js';
import { currentObjective, hintReady, secondsUntilHint } from './hints.js';
import { availableMoves } from './next-moves.js';
import { contentStats } from './content-stats.js';
import { PROOF } from './proof-record.js';

export function drawBanner(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, BANNER.h);
  g.addColorStop(0, '#16100b');
  g.addColorStop(1, '#0b0806');
  ctx.fillStyle = g;
  ctx.fillRect(BANNER.x, BANNER.y, BANNER.w, BANNER.h);
  ctx.fillStyle = '#b22a20';
  ctx.fillRect(0, BANNER.h - 4, BANNER.w, 4);
  // the title, as a stamped block of type
  ctx.fillStyle = '#b22a20';
  roundRect(ctx, 14, 12, 196, 56, 6);
  ctx.fill();
  ctx.fillStyle = '#fff1d6';
  font(ctx, 13, 'bold', SANS);
  ctx.fillText('SET IN', 26, 34);
  font(ctx, 27, 'bold', SERIF);
  ctx.fillText('REVERSE', 26, 60);
  ctx.save();
  ctx.translate(196, 34);
  ctx.scale(-1, 1);
  font(ctx, 13, 'bold', SANS);
  ctx.globalAlpha = 0.6;
  ctx.fillText('ESREVER', 0, 0);
  ctx.restore();
  ctx.fillStyle = '#ffe9b0';
  fitText(ctx, 'THE TYPE IS SET BACKWARDS. SO IS THE WAY OUT.', 228, 44, 1036, 34, 'bold', SERIF);
  ctx.fillStyle = '#c9b48a';
  fitText(ctx, 'Locked in a 1958 letterpress room: read the wall in a mirror, pull a proof, and dial the door before the press runs.', 230, 68, 1036, 16, 'normal', SERIF);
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
  const x = PANEL.x;
  let y = PANEL.y;
  const w = PANEL.w;
  // the timer
  const left = timeLeft(state);
  const late = left <= 0;
  ctx.fillStyle = '#1a0b08';
  roundRect(ctx, x, y, w, 84, 10);
  ctx.fill();
  ctx.strokeStyle = '#b22a20';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ff9a7a';
  font(ctx, 16, 'bold', SANS);
  ctx.fillText(late ? 'THE PRESS IS RUNNING' : 'GOES TO PRESS IN', x + 14, y + 26);
  const pulse = left < 60 && !late ? 0.6 + 0.4 * Math.abs(Math.sin(state.stamp * 4)) : 1;
  ctx.fillStyle = `rgba(255,70,50,${pulse})`;
  font(ctx, 50, 'bold', TYPE);
  ctx.fillText(late ? `+${formatClock(-left)}` : formatClock(left), x + 12, y + 74);
  ctx.fillStyle = '#c9b48a';
  font(ctx, 12, 'bold', SANS);
  ctx.textAlign = 'right';
  ctx.fillText('MIDNIGHT · 23 DEC 1958', x + w - 12, y + 26);
  ctx.fillStyle = '#ffe0a0';
  font(ctx, 14, 'bold', SANS);
  ctx.fillText(`MOVES ${state.moves} · FEWEST ${PROOF.fewestMoves}`, x + w - 12, y + 50);
  ctx.fillStyle = '#c9b48a';
  font(ctx, 12, 'bold', SANS);
  ctx.fillText(`HINTS USED ${state.hintsUsed}`, x + w - 12, y + 74);
  ctx.textAlign = 'left';
  y += 92;
  // the lock board
  ctx.fillStyle = '#17110c';
  roundRect(ctx, x, y, w, 132, 10);
  ctx.fill();
  ctx.fillStyle = '#f1d38a';
  font(ctx, 18, 'bold', SANS);
  ctx.fillText(`LOCKS ${locksOpen(state)} OF ${LOCKS.length} OPEN`, x + 14, y + 26);
  LOCKS.forEach((lock, i) => {
    const open = isSolved(state, lock.id);
    const ry = y + 38 + i * 30;
    ctx.fillStyle = open ? 'rgba(60,120,60,0.35)' : 'rgba(178,42,32,0.25)';
    roundRect(ctx, x + 10, ry, w - 20, 26, 5);
    ctx.fill();
    drawPadlockGlyph(ctx, x + 18, ry + 2, open, open ? '#8be08a' : '#ff7a5a');
    ctx.fillStyle = '#efe2c4';
    font(ctx, 14, 'bold', SANS);
    ctx.fillText(lock.name, x + 44, ry + 18);
    ctx.fillStyle = open ? '#8be08a' : '#ff7a5a';
    ctx.textAlign = 'right';
    ctx.fillText(open ? 'OPEN' : lock.kind.toUpperCase(), x + w - 18, ry + 18);
    ctx.textAlign = 'left';
  });
  y += 140;
  // progress and the current objective
  ctx.fillStyle = '#17110c';
  roundRect(ctx, x, y, w, 64, 10);
  ctx.fill();
  ctx.fillStyle = '#f1d38a';
  font(ctx, 16, 'bold', SANS);
  ctx.fillText(`SOLVED ${state.solved.length} OF ${PUZZLES.length}`, x + 14, y + 22);
  for (let i = 0; i < PUZZLES.length; i++) {
    ctx.fillStyle = isSolved(state, PUZZLES[i].id) ? '#e0b048' : '#3a2e20';
    ctx.fillRect(x + 160 + i * 17, y + 10, 14, 14);
  }
  const obj = currentObjective(state);
  ctx.fillStyle = '#efe2c4';
  font(ctx, 14, 'bold', SANS);
  const done = !obj && state.ended;
  const now = obj ? PUZZLES.find((p) => p.id === obj.id).name : done ? 'Escaped — all 3 locks open' : 'Walk out the door';
  // a ticked box once you are out
  ctx.strokeStyle = done ? '#8be08a' : '#efe2c4';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 15, y + 36, 14, 14);
  if (done) {
    ctx.strokeStyle = '#8be08a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 17, y + 43); ctx.lineTo(x + 21, y + 48); ctx.lineTo(x + 31, y + 33);
    ctx.stroke();
  }
  ctx.fillStyle = done ? '#8be08a' : '#efe2c4';
  fitText(ctx, `${done ? 'DONE' : 'NOW'}: ${now}`, x + 38, y + 48, w - 52, 15, 'bold', SANS);
  y += 72;
  drawDarmoBox(ctx, state, x, y, w, PANEL.y + PANEL.h - y);
}

export function drawInventory(ctx, state) {
  const { x, y, w, h } = INVENTORY;
  ctx.fillStyle = '#17110c';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.fillStyle = '#f1d38a';
  font(ctx, 16, 'bold', SANS);
  ctx.fillText(`INVENTORY ${state.inv.length}/${SLOT_COUNT}`, x + 12, y + 21);
  const held = heldItem(state);
  ctx.fillStyle = held ? '#ffcf6a' : '#8a7a5a';
  fitText(ctx, held ? `IN HAND: ${itemName(state, held).toUpperCase()}` : 'Click an item to hold it · click two to combine', x + 190, y + 21, w - 200, 15, 'bold', SANS);
  for (let i = 0; i < SLOT_COUNT; i++) {
    const r = slotRect(i);
    const id = state.inv[i];
    const isHeld = i === state.hand && id;
    ctx.fillStyle = isHeld ? '#4a3418' : '#241a12';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = isHeld ? '#ffcf6a' : '#5a4428';
    ctx.lineWidth = isHeld ? 3 : 1.5;
    ctx.stroke();
    ctx.fillStyle = '#c9b48a';
    font(ctx, 14, 'bold', SANS);
    ctx.fillText(String(i + 1), r.x + 6, r.y + 16);
    if (id) {
      drawItemIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2 + 2, 0.95, state);
      if (isHeld) {
        ctx.fillStyle = '#ffcf6a';
        roundRect(ctx, r.x + 14, r.y + r.h - 16, r.w - 28, 14, 4);
        ctx.fill();
        ctx.fillStyle = '#2a1a08';
        font(ctx, 10, 'bold', SANS);
        ctx.textAlign = 'center';
        ctx.fillText('IN HAND', r.x + r.w / 2, r.y + r.h - 5);
        ctx.textAlign = 'left';
      }
    }
  }
}

export const MOVE_ROWS = [0, 1].map((i) => ({ x: NEXT_MOVES.x + 10, y: NEXT_MOVES.y + 34 + i * 46, w: NEXT_MOVES.w - 20, h: 40 }));

export function drawNextMoves(ctx, state) {
  const { x, y, w, h } = NEXT_MOVES;
  ctx.fillStyle = '#17110c';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.fillStyle = '#f1d38a';
  font(ctx, 16, 'bold', SANS);
  ctx.fillText('NEXT MOVE', x + 12, y + 22);
  const ready = hintReady(state);
  ctx.fillStyle = ready ? '#ffcf6a' : '#6a5a40';
  ctx.textAlign = 'right';
  font(ctx, 14, 'bold', SANS);
  ctx.fillText(ready ? 'H · HINT READY (stuck)' : `H · hint unlocks if stuck ${secondsUntilHint(state)}s`, x + w - 12, y + 22);
  ctx.textAlign = 'left';
  availableMoves(state).forEach((m, i) => {
    const r = MOVE_ROWS[i];
    ctx.fillStyle = i === 0 ? '#3a2412' : '#241a12';
    roundRect(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fill();
    ctx.fillStyle = '#b22a20';
    roundRect(ctx, r.x + 6, r.y + 6, 28, 28, 5);
    ctx.fill();
    ctx.fillStyle = '#fff3d8';
    font(ctx, 18, 'bold', SANS);
    ctx.fillText(i === 0 ? 'A' : 'B', r.x + 13, r.y + 27);
    ctx.fillStyle = '#ffe9b0';
    font(ctx, 18, 'bold', SANS);
    ctx.fillText(m.label, r.x + 44, r.y + 27);
    const lw = ctx.measureText(m.label).width;
    ctx.fillStyle = '#c9b48a';
    fitText(ctx, `: ${m.effect(state)}`, r.x + 48 + lw, r.y + 27, r.w - lw - 58, 16, 'normal', SANS);
  });
}

export function drawContentBar(ctx) {
  const { x, y, w, h } = CONTENT_BAR;
  ctx.fillStyle = '#0b0806';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x, y, w, 2);
  const text = contentStats().map(([n, label]) => `${n} ${label}`).join('  ·  ');
  ctx.fillStyle = '#d8c39a';
  ctx.textAlign = 'center';
  fitText(ctx, text, w / 2, y + 28, w - 30, 17, 'bold', SANS);
  ctx.textAlign = 'left';
}

/** Verb labels on the room's hotspots ("LOOK Composing stick"), lock tags, and NEW dots. Room-local. */
export function drawHotspotPills(ctx, state) {
  const held = heldItem(state);
  state.pillRects = [];
  for (const h of visibleHotspots(state)) {
    const hovered = state.hover === h.id;
    if (!hovered && !(state.showLabels && h.main)) continue;
    const verb = hovered && held ? 'USE' : h.verb(state);
    const name = hovered && held ? `${ITEMS[held].name} → ${h.name}` : h.name;
    font(ctx, 15, 'bold', SANS);
    const vw = ctx.measureText(verb).width + 14;
    font(ctx, 15, 'bold', SANS);
    const nw = ctx.measureText(name).width + 14;
    let tagW = 0;
    if (h.lock) tagW = 74;
    const total = vw + nw + tagW;
    const px = Math.max(4, Math.min(h.pill.x, 912 - total));
    const py = h.pill.y;
    state.pillRects.push({ id: h.id, x: px, y: py, w: total, h: 26 });
    if (h.anchor) drawLeader(ctx, px, py, total, 26, h.anchor);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = hovered ? 'rgba(255,240,200,0.97)' : 'rgba(240,226,190,0.92)';
    roundRect(ctx, px, py, total, 26, 13);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = hovered ? '#b22a20' : '#2a1a10';
    roundRect(ctx, px, py, vw, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#fff3d8';
    font(ctx, 15, 'bold', SANS);
    ctx.fillText(verb, px + 7, py + 18);
    ctx.fillStyle = '#1e140c';
    ctx.fillText(name, px + vw + 6, py + 18);
    if (h.lock) {
      const open = isSolved(state, h.lock);
      ctx.fillStyle = open ? '#2c6a2c' : '#b22a20';
      roundRect(ctx, px + vw + nw, py + 3, tagW - 4, 20, 10);
      ctx.fill();
      ctx.fillStyle = '#fff3d8';
      font(ctx, 12, 'bold', SANS);
      ctx.fillText(open ? 'OPEN' : 'LOCKED', px + vw + nw + 10, py + 17);
    }
    if (!state.touched?.[h.id] && h.main) {
      ctx.fillStyle = '#ffcf6a';
      ctx.beginPath();
      ctx.arc(px + total - 2, py + 2, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** A thin line from a label to the thing it names, ending in a dot on the thing. */
function drawLeader(ctx, x, y, w, h, a) {
  const nx = Math.max(x + 12, Math.min(a.x, x + w - 12));
  const ny = a.y < y ? y : a.y > y + h ? y + h : y + h / 2;
  if (a.x >= x && a.x <= x + w && a.y >= y && a.y <= y + h) return;
  ctx.strokeStyle = 'rgba(255,236,190,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(nx, ny);
  ctx.lineTo(a.x, a.y);
  ctx.stroke();
  ctx.fillStyle = '#ffcf6a';
  ctx.strokeStyle = '#2a1a10';
  ctx.beginPath();
  ctx.arc(a.x, a.y, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

const CAPTION_X = 272;

export function drawCaption(ctx, state) {
  const text = state.caption?.text;
  if (!text || state.overlay) return;
  const age = state.elapsed - state.caption.at;
  const alpha = Math.max(0.55, Math.min(1, 1.6 - age / 12));
  ctx.fillStyle = `rgba(8,5,3,${0.82 * alpha})`;
  // kept clear of the safe in the left corner
  ctx.fillRect(CAPTION_X, ROOM.h - 46, ROOM.w - CAPTION_X, 46);
  ctx.fillStyle = `rgba(255,236,190,${alpha})`;
  font(ctx, 15, 'normal', SERIF);
  drawWrapped(ctx, text, CAPTION_X + 12, ROOM.h - 27, ROOM.w - CAPTION_X - 24, 18, 2);
}
