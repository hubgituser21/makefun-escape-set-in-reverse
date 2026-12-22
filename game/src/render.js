// Composes one frame: banner, the room (still layer, moving props, light, labels, caption,
// close-up), then the status panel, inventory, next-move box and content bar.

import { ROOM, SCREEN_W, SCREEN_H } from './layout.js';
import { roundRect } from './text.js';
import { staticRoom } from './room-render.js';
import { drawFloorThings, drawStick, drawHandMirror, drawClock, drawPress, drawDrawerLock, drawSafe, drawDoor, drawBenchItems, drawApron } from './props.js';
import { drawLamp, drawLampCord, drawLighting } from './lighting.js';
import { drawBanner, drawPanel, drawInventory, drawNextMoves, drawContentBar, drawHotspotPills, drawCaption } from './ui-panels.js';
import { drawOverlay } from './overlays.js';
import { HOTSPOTS } from './hotspots.js';
import { timeLeft, DEADLINE_SECONDS } from './state.js';
import { drawFx, shakeOffset } from './feedback-fx.js';

function drawHoverGlow(ctx, state) {
  if (!state.hover || state.overlay) return;
  const h = HOTSPOTS.find((x) => x.id === state.hover);
  if (!h) return;
  const r = h.rect;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,214,120,0.85)';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(255,200,90,0.9)';
  ctx.shadowBlur = 14;
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.stroke();
  ctx.restore();
}

export function drawRoom(ctx, state) {
  const shake = shakeOffset(state);
  ctx.save();
  ctx.translate(ROOM.x + shake.x, ROOM.y + shake.y);
  ctx.beginPath();
  ctx.rect(0, 0, ROOM.w, ROOM.h);
  ctx.clip();
  ctx.drawImage(staticRoom(), 0, 0);
  const minutesPastEleven = 45 + ((DEADLINE_SECONDS - timeLeft(state)) / DEADLINE_SECONDS) * 15;
  drawLampCord(ctx, state);
  drawClock(ctx, state, minutesPastEleven);
  drawStick(ctx, state);
  drawDrawerLock(ctx, state);
  drawPress(ctx, state);
  drawFloorThings(ctx);
  drawSafe(ctx, state);
  drawDoor(ctx, state);
  drawApron(ctx, state);
  drawBenchItems(ctx, state);
  drawLamp(ctx, state);
  drawLighting(ctx, state, ROOM.w, ROOM.h);
  drawHandMirror(ctx, state);
  drawHoverGlow(ctx, state);
  if (!state.overlay) drawHotspotPills(ctx, state);
  drawCaption(ctx, state);
  drawOverlay(ctx, state);
  ctx.restore();
  ctx.strokeStyle = '#5a4428';
  ctx.lineWidth = 2;
  ctx.strokeRect(ROOM.x - 1, ROOM.y - 1, ROOM.w + 2, ROOM.h + 2);
}

export function drawFrame(ctx, state) {
  ctx.fillStyle = '#0b0806';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  drawBanner(ctx);
  drawRoom(ctx, state);
  drawPanel(ctx, state);
  drawInventory(ctx, state);
  drawNextMoves(ctx, state);
  drawContentBar(ctx);
  drawFx(ctx, state);
}
