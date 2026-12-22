// Light and shadow: one yellow lamp over the press, cold moonlight through the barred window,
// dust turning in the lamp's cone, and the dark pressing in from the corners.

import { mulberry32 } from './seed.js';

export const LAMP = { x: 236, y: 96 };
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

/** A little shadow in the corners, the lamp's warm light over the type cases, and cold moonlight from the window. */
export function drawLighting(ctx, state, w, h) {
  const bright = state.flags.lampBright ? 1 : 0;
  const flicker = 0.02 * Math.sin(state.stamp * 13) * Math.sin(state.stamp * 3.1);
  // the corners fall off, but the room stays readable
  const dark = ctx.createRadialGradient(470, 280, 140, 470, 280, 640);
  dark.addColorStop(0, 'rgba(0,0,0,0)');
  dark.addColorStop(0.55, `rgba(8,4,10,${0.08 - bright * 0.04})`);
  dark.addColorStop(1, `rgba(4,2,8,${0.46 - bright * 0.12})`);
  ctx.fillStyle = dark;
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // cold moonlight: a blue wash on the left wall and a shaft across the floor
  const wall = ctx.createRadialGradient(50, 100, 10, 50, 100, 200);
  wall.addColorStop(0, 'rgba(90,130,200,0.28)');
  wall.addColorStop(1, 'rgba(90,130,200,0)');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 260, 320);
  const moon = ctx.createLinearGradient(40, 100, 300, 500);
  moon.addColorStop(0, 'rgba(110,150,220,0.30)');
  moon.addColorStop(1, 'rgba(60,90,160,0)');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.moveTo(22, 60); ctx.lineTo(78, 64); ctx.lineTo(340, 500); ctx.lineTo(190, 520);
  ctx.fill();
  // warm room light, so wood, iron and paper all read
  const warm = ctx.createRadialGradient(LAMP.x + 120, 260, 30, LAMP.x + 120, 260, 520);
  warm.addColorStop(0, `rgba(255,190,110,${0.16 + bright * 0.06 + flicker})`);
  warm.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, w, h);
  // the lamp's own cone: narrow and faint, over the type cases
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(LAMP.x - 30, LAMP.y);
  ctx.lineTo(LAMP.x + 30, LAMP.y);
  ctx.lineTo(LAMP.x + 150, 470);
  ctx.lineTo(LAMP.x - 150, 470);
  ctx.clip();
  const cone = ctx.createRadialGradient(LAMP.x, LAMP.y, 8, LAMP.x, LAMP.y, 380);
  cone.addColorStop(0, `rgba(255,215,130,${0.26 + bright * 0.08 + flicker})`);
  cone.addColorStop(0.5, 'rgba(255,190,90,0.08)');
  cone.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = cone;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
  // the small work light over the bench, so the tin and the knife can be found
  const work = ctx.createRadialGradient(830, 398, 6, 830, 398, 130);
  work.addColorStop(0, 'rgba(255,190,110,0.30)');
  work.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = work;
  ctx.fillRect(700, 270, 216, 256);
  // dawn through the open door: gold and rose, poured across the floor
  const d = state.anim.door;
  if (d > 0.05) {
    const glow = ctx.createRadialGradient(766, 300, 20, 766, 300, 420);
    glow.addColorStop(0, `rgba(255,200,130,${0.45 * d})`);
    glow.addColorStop(1, 'rgba(255,170,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(300, 0, 616, h);
    const shaft = ctx.createLinearGradient(766, 372, 560, 526);
    shaft.addColorStop(0, `rgba(255,214,150,${0.55 * d})`);
    shaft.addColorStop(1, 'rgba(255,190,130,0)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(724, 372); ctx.lineTo(810, 372); ctx.lineTo(900, 526); ctx.lineTo(470, 526);
    ctx.fill();
  }
  // dust motes turning in the lamp's light
  for (const m of dust) {
    const t = state.stamp * m.speed;
    const y = LAMP.y + 16 + ((m.y + t) % 1) * 300;
    const spread = ((y - LAMP.y) / 300) * 120;
    const x = LAMP.x + (m.x - 0.5) * 2 * spread + Math.sin(state.stamp * 0.5 + m.phase) * 6;
    ctx.fillStyle = `rgba(255,230,170,${0.2 + 0.2 * Math.sin(m.phase + state.stamp)})`;
    ctx.beginPath();
    ctx.arc(x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
