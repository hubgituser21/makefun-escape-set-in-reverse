// Light and shadow: one yellow lamp over the press, cold moonlight through the barred window,
// dust turning in the lamp's cone, and the dark pressing in from the corners.

import { mulberry32 } from './seed.js';

const LAMP = { x: 458, y: 128 };
const dust = [];
{
  const rand = mulberry32(23);
  for (let i = 0; i < 70; i++) {
    dust.push({ x: rand(), y: rand(), r: 0.6 + rand() * 1.6, speed: 0.02 + rand() * 0.05, phase: rand() * 6.28 });
  }
}

/** The lamp's cord, drawn early so the wall clue and its mirror callout hang in front of it. */
export function drawLampCord(ctx, state) {
  const sway = Math.sin(state.stamp * 0.7) * 2;
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(LAMP.x, 0);
  ctx.lineTo(LAMP.x + sway, LAMP.y - 18);
  ctx.stroke();
}

export function drawLamp(ctx, state) {
  const sway = Math.sin(state.stamp * 0.7) * 2;
  // enamel shade
  ctx.fillStyle = '#2c3a2c';
  ctx.beginPath();
  ctx.moveTo(LAMP.x + sway - 10, LAMP.y - 20);
  ctx.lineTo(LAMP.x + sway + 10, LAMP.y - 20);
  ctx.lineTo(LAMP.x + sway + 36, LAMP.y);
  ctx.lineTo(LAMP.x + sway - 36, LAMP.y);
  ctx.fill();
  ctx.fillStyle = '#e8dcbc';
  ctx.fillRect(LAMP.x + sway - 36, LAMP.y - 2, 72, 3);
  const bulb = ctx.createRadialGradient(LAMP.x + sway, LAMP.y + 2, 1, LAMP.x + sway, LAMP.y + 2, 18);
  bulb.addColorStop(0, '#fffbe0');
  bulb.addColorStop(0.5, 'rgba(255,214,120,0.9)');
  bulb.addColorStop(1, 'rgba(255,180,60,0)');
  ctx.fillStyle = bulb;
  ctx.beginPath();
  ctx.arc(LAMP.x + sway, LAMP.y + 2, 18, 0, Math.PI * 2);
  ctx.fill();
  // pull chain
  ctx.strokeStyle = '#c9a14a';
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 2]);
  ctx.beginPath();
  ctx.moveTo(LAMP.x + sway + 24, LAMP.y);
  ctx.lineTo(LAMP.x + sway + 26, LAMP.y + 26);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#c9a14a';
  ctx.beginPath();
  ctx.arc(LAMP.x + sway + 26, LAMP.y + 28, 3, 0, Math.PI * 2);
  ctx.fill();
}

/** Darkens the room away from the lamp, then adds the warm cone and the moonlight. */
export function drawLighting(ctx, state, w, h) {
  const bright = state.flags.lampBright ? 1 : 0;
  const flicker = 0.03 * Math.sin(state.stamp * 13) * Math.sin(state.stamp * 3.1);
  // darkness, thick in the corners
  const dark = ctx.createRadialGradient(LAMP.x, LAMP.y + 110, 60, LAMP.x, LAMP.y + 110, 620);
  dark.addColorStop(0, 'rgba(0,0,0,0)');
  dark.addColorStop(0.45, `rgba(8,4,10,${0.16 - bright * 0.08 + flicker})`);
  dark.addColorStop(1, `rgba(4,2,8,${0.62 - bright * 0.2})`);
  ctx.fillStyle = dark;
  ctx.fillRect(0, 0, w, h);
  // cold moonlight falling from the window across the floor
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const moon = ctx.createLinearGradient(40, 100, 260, 480);
  moon.addColorStop(0, 'rgba(80,110,160,0.14)');
  moon.addColorStop(1, 'rgba(40,60,100,0)');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.moveTo(22, 60); ctx.lineTo(76, 70); ctx.lineTo(300, 480); ctx.lineTo(150, 500);
  ctx.fill();
  // the lamp's warm cone
  // the cone is soft at its edges: a radial falloff, clipped to a widening wedge, drawn twice
  for (const [spread, alpha] of [[300, 0.12], [220, 0.16]]) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(LAMP.x - 30, LAMP.y);
    ctx.lineTo(LAMP.x + 30, LAMP.y);
    ctx.lineTo(LAMP.x + spread, 440);
    ctx.lineTo(LAMP.x - spread, 440);
    ctx.clip();
    const cone = ctx.createRadialGradient(LAMP.x, LAMP.y, 10, LAMP.x, LAMP.y, 330);
    cone.addColorStop(0, `rgba(255,210,120,${alpha * 2 + bright * 0.08 + flicker})`);
    cone.addColorStop(0.6, `rgba(255,180,80,${alpha})`);
    cone.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = cone;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
  const pool = ctx.createRadialGradient(LAMP.x, 420, 10, LAMP.x, 420, 230);
  pool.addColorStop(0, `rgba(255,190,100,${0.22 + bright * 0.1})`);
  pool.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(LAMP.x - 240, 300, 480, 226);
  // the small work light over the bench, so the tin and the knife can be found
  const work = ctx.createRadialGradient(830, 398, 6, 830, 398, 130);
  work.addColorStop(0, 'rgba(255,190,110,0.28)');
  work.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = work;
  ctx.fillRect(700, 270, 216, 256);
  // dawn through the open door
  if (state.anim.door > 0.05) {
    const dawn = ctx.createLinearGradient(766, 372, 640, 526);
    dawn.addColorStop(0, `rgba(170,200,240,${0.35 * state.anim.door})`);
    dawn.addColorStop(1, 'rgba(170,200,240,0)');
    ctx.fillStyle = dawn;
    ctx.beginPath();
    ctx.moveTo(722, 372); ctx.lineTo(810, 372); ctx.lineTo(880, 526); ctx.lineTo(560, 526);
    ctx.fill();
  }
  // dust motes turning in the cone
  for (const d of dust) {
    const t = state.stamp * d.speed;
    const y = LAMP.y + 16 + ((d.y + t) % 1) * 280;
    const spread = ((y - LAMP.y) / 300) * 240;
    const x = LAMP.x + (d.x - 0.5) * 2 * spread + Math.sin(state.stamp * 0.5 + d.phase) * 6;
    ctx.fillStyle = `rgba(255,230,170,${0.25 + 0.25 * Math.sin(d.phase + state.stamp)})`;
    ctx.beginPath();
    ctx.arc(x, y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
