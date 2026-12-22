// Composes one frame. The room is painted flat on an offscreen plate through the camera, printed by
// print-look.js, and laid on the newsprint page; labels, caption and close-ups go on top in crisp
// ink, then the masthead, the fact column, the inventory, the next moves and the content line.

import { ROOM, ROOM_RECT } from './layout.js';
import { roundRect, collectLetters, inkLetters } from './text.js';
import { staticRoom, staticLetters } from './room-render.js';
import { drawStick, drawHandMirror, drawMirrorWords, drawClock, drawPress, drawDrawerLock, drawSafe, drawDoor, drawBenchItems, drawApron } from './props.js';
import { drawLamp, drawLampCord, drawLighting, drawDust } from './lighting.js';
import { drawBanner, drawPanel, drawInventory, drawNextMoves, drawContentBar, drawHotspotPills, drawCaption } from './ui-panels.js';
import { drawOverlay } from './overlays.js';
import { HOTSPOTS } from './hotspots.js';
import { timeLeft, DEADLINE_SECONDS } from './state.js';
import { drawFx, shakeOffset } from './feedback-fx.js';
import { applyCamera, throughCamera, updateCamera } from './camera.js';
import { printPlate } from './print-look.js';
import { drawSheet } from './paper.js';
import { moodOf, INK } from './inks.js';

/** What a close-up is about, so it can be ringed in the room beside it. */
const FOCUS = { keypad: [14, 308, 160, 186], dial: [714, 100, 104, 278] };

/** Where the lamplight falls: on the wall line, the mirror and the press. */
const POOL = { x: 420, y: 205 };

let plate = null;
let lettering = [];

function drawRing(ctx, r, pulse) {
  ctx.save();
  ctx.strokeStyle = `rgba(255,226,150,${pulse})`;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = 'rgba(255,200,90,0.9)';
  ctx.shadowBlur = 14;
  roundRect(ctx, ...r, 6);
  ctx.stroke();
  ctx.restore();
}

/** Paints the scene, unprinted, in room coordinates. */
function paintScene(ctx, state, still) {
  ctx.drawImage(still, 0, 0, ROOM.w, ROOM.h);
  drawLampCord(ctx, state);
  drawClock(ctx, state, 45 + ((DEADLINE_SECONDS - timeLeft(state)) / DEADLINE_SECONDS) * 15);
  drawStick(ctx, state);
  drawDrawerLock(ctx, state);
  drawPress(ctx, state);
  drawSafe(ctx, state);
  drawDoor(ctx, state);
  drawApron(ctx, state);
  drawBenchItems(ctx, state);
  drawLamp(ctx, state);
  drawLighting(ctx, state, ROOM.w, ROOM.h);
  drawHandMirror(ctx, state);
}

function printedRoom(state) {
  if (!plate) {
    plate = document.createElement('canvas');
    plate.width = ROOM_RECT.w;
    plate.height = ROOM_RECT.h;
  }
  const still = staticRoom();
  const ctx = plate.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  ctx.scale(ROOM.s, ROOM.s);
  applyCamera(ctx, state);
  lettering = collectLetters(ctx, () => paintScene(ctx, state, still));
  // at dawn the light comes through the door; before that, from the lamp over the press
  const dawn = state.anim.door;
  const from = throughCamera(state, POOL.x + (766 - POOL.x) * dawn, POOL.y + (290 - POOL.y) * dawn);
  const reach = (state.flags.lampBright ? 640 : 540) * (state.camera?.s ?? 1) + 6 * Math.sin(state.stamp * 9) * Math.sin(state.stamp * 2.3);
  return printPlate(plate, moodOf(state), { x: from.x * ROOM.s, y: from.y * ROOM.s, r: reach * ROOM.s }, state.frozen);
}

export function drawRoom(ctx, state) {
  if (state.frozen || !state.camera) updateCamera(state, 1);
  const shake = shakeOffset(state);
  const picture = printedRoom(state);
  ctx.save();
  ctx.beginPath();
  ctx.rect(ROOM_RECT.x, ROOM_RECT.y, ROOM_RECT.w, ROOM_RECT.h);
  ctx.clip();
  ctx.translate(ROOM.x + shake.x, ROOM.y + shake.y);
  ctx.drawImage(picture, 0, 0);
  ctx.scale(ROOM.s, ROOM.s);
  ctx.save();
  applyCamera(ctx, state);
  inkLetters(ctx, staticLetters());
  inkLetters(ctx, lettering);
  drawMirrorWords(ctx, state);
  drawDust(ctx, state);
  const focus = FOCUS[state.overlay?.kind];
  if (focus) drawRing(ctx, focus, 0.7 + 0.3 * Math.sin(state.stamp * 4));
  const hovered = !state.overlay && HOTSPOTS.find((h) => h.id === state.hover);
  if (hovered) drawRing(ctx, [hovered.rect.x, hovered.rect.y, hovered.rect.w, hovered.rect.h], 0.9);
  ctx.restore();
  if (!state.overlay) drawHotspotPills(ctx, state);
  drawCaption(ctx, state);
  drawOverlay(ctx, state);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(ROOM_RECT.x, ROOM_RECT.y, ROOM_RECT.w, ROOM_RECT.h);
}

export function drawFrame(ctx, state) {
  drawSheet(ctx);
  drawBanner(ctx);
  drawRoom(ctx, state);
  drawPanel(ctx, state);
  drawInventory(ctx, state);
  drawNextMoves(ctx, state);
  drawContentBar(ctx);
  drawFx(ctx, state);
}
