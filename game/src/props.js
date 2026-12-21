// The parts of the room that change as you play, drawn every frame in room-local coordinates:
// the composing stick with its backwards line, the clock, the iron hand press, the padlocked drawer,
// the paper safe with its keypad, the door with its letter dial, and the things on the workbench.

import { font, SERIF, SANS, TYPE, roundRect, drawMirroredText } from './text.js';
import { stickLine, codeString } from './clues.js';

function iron(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#4a4e55');
  g.addColorStop(0.35, '#23262b');
  g.addColorStop(1, '#0e0f12');
  return g;
}

function brass(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#f2d688');
  g.addColorStop(0.5, '#b8892f');
  g.addColorStop(1, '#6a4612');
  return g;
}

export function drawStick(ctx, state) {
  const x = 296;
  const y = 10;
  const w = 312;
  // brackets
  ctx.fillStyle = '#1a1a1c';
  ctx.fillRect(x + 20, y - 10, 8, 52);
  ctx.fillRect(x + w - 28, y - 10, 8, 52);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(x + 6, y + 8, w, 44);
  // steel stick
  ctx.fillStyle = iron(ctx, x, y, x, y + 44);
  ctx.fillRect(x, y, w, 44);
  ctx.fillStyle = '#8c929a';
  ctx.fillRect(x, y, w, 4);
  ctx.fillRect(x, y + 40, w, 4);
  ctx.fillStyle = '#5a5f66';
  ctx.fillRect(x + w - 14, y - 6, 14, 56);
  // lead type, every sort a grey block with its letter cut backwards
  const line = stickLine(state);
  const cell = Math.min(11, (w - 28) / line.length);
  ctx.fillStyle = '#9aa0a8';
  ctx.fillRect(x + 6, y + 5, cell * line.length + 4, 35);
  for (let i = 0; i < line.length; i++) {
    ctx.fillStyle = i % 2 ? '#80868e' : '#8a9098';
    ctx.fillRect(x + 8 + i * cell, y + 6, cell - 1, 33);
  }
  ctx.fillStyle = '#121316';
  font(ctx, 17, 'bold', TYPE);
  // typeset right-to-left and mirrored: the line reads backwards from the room
  const reversed = [...line].reverse().join('');
  for (let i = 0; i < reversed.length; i++) {
    drawMirroredText(ctx, reversed[i], x + 8 + i * cell + cell / 2, y + 28);
  }
}

/** After the mirror has been held to the stick, a pinned callout shows its reading in the room. */
export function drawMirrorCallout(ctx, state) {
  if (!state.flags.mirrorRead) return;
  const cx = 452;
  const cy = 82;
  ctx.strokeStyle = 'rgba(255,230,160,0.8)';
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(452, 54);
  ctx.lineTo(cx, cy - 26);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = brass(ctx, cx - 160, cy - 26, cx + 160, cy + 26);
  roundRect(ctx, cx - 166, cy - 28, 332, 58, 28);
  ctx.fill();
  ctx.restore();
  const g = ctx.createLinearGradient(cx, cy - 22, cx, cy + 24);
  g.addColorStop(0, '#d8ecf8');
  g.addColorStop(1, '#7c9cb4');
  ctx.fillStyle = g;
  roundRect(ctx, cx - 160, cy - 22, 320, 46, 22);
  ctx.fill();
  ctx.fillStyle = '#10202c';
  font(ctx, 14, 'bold', SANS);
  ctx.textAlign = 'center';
  ctx.fillText('MIRROR READS:', cx - 70, cy + 7);
  font(ctx, 30, 'bold', TYPE);
  ctx.fillStyle = '#8a1a12';
  ctx.fillText(codeString(state), cx + 70, cy + 12);
  ctx.textAlign = 'left';
}

export function drawClock(ctx, state, minutesPastEleven) {
  const cx = 766;
  const cy = 48;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.arc(cx + 4, cy + 5, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath();
  ctx.arc(cx, cy, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#efe2c2';
  ctx.beginPath();
  ctx.arc(cx, cy, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1c12';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillRect(cx + Math.sin(a) * 21 - 1, cy - Math.cos(a) * 21 - 1, 2.5, 2.5);
  }
  const mins = minutesPastEleven % 60;
  const hours = 11 + minutesPastEleven / 60;
  const ma = (mins / 60) * Math.PI * 2;
  const ha = ((hours % 12) / 12) * Math.PI * 2;
  ctx.strokeStyle = '#1a1008';
  ctx.lineCap = 'round';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(ha) * 13, cy - Math.cos(ha) * 13);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(ma) * 20, cy - Math.cos(ma) * 20);
  ctx.stroke();
  ctx.strokeStyle = '#b22a20';
  ctx.lineWidth = 1;
  const sa = ((state.elapsed % 60) / 60) * Math.PI * 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(sa) * 21, cy - Math.cos(sa) * 21);
  ctx.stroke();
  ctx.lineCap = 'butt';
}

export function drawPress(ctx, state) {
  const lever = state.anim.lever; // 0 rest .. 1 pulled
  // shadow on floor and on the wall behind
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.ellipse(462, 418, 170, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // its soft shadow on the wainscot behind
  const back = ctx.createRadialGradient(462, 330, 20, 462, 330, 170);
  back.addColorStop(0, 'rgba(10,5,0,0.45)');
  back.addColorStop(1, 'rgba(10,5,0,0)');
  ctx.fillStyle = back;
  ctx.fillRect(290, 200, 344, 172);
  // legs and base
  ctx.fillStyle = iron(ctx, 340, 340, 600, 420);
  ctx.fillRect(350, 352, 24, 64);
  ctx.fillRect(548, 352, 24, 64);
  ctx.fillRect(338, 404, 246, 14);
  // the long rails carrying the bed
  ctx.fillStyle = '#2a2d33';
  ctx.fillRect(316, 330, 300, 16);
  ctx.fillStyle = '#5c626a';
  ctx.fillRect(316, 330, 300, 3);
  // cheeks (the two upright columns)
  ctx.fillStyle = iron(ctx, 384, 160, 410, 330);
  ctx.beginPath();
  ctx.moveTo(382, 176); ctx.lineTo(410, 176); ctx.lineTo(404, 334); ctx.lineTo(388, 334);
  ctx.fill();
  ctx.fillStyle = iron(ctx, 512, 160, 540, 330);
  ctx.beginPath();
  ctx.moveTo(512, 176); ctx.lineTo(540, 176); ctx.lineTo(534, 334); ctx.lineTo(518, 334);
  ctx.fill();
  // crown with the sun emblem of Sinar Timbal
  ctx.fillStyle = iron(ctx, 370, 150, 552, 186);
  ctx.beginPath();
  ctx.moveTo(370, 186); ctx.lineTo(552, 186); ctx.lineTo(540, 160); ctx.quadraticCurveTo(461, 146, 382, 160);
  ctx.fill();
  ctx.fillStyle = brass(ctx, 446, 150, 478, 180);
  ctx.beginPath();
  ctx.arc(461, 168, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a14a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    const a = Math.PI + (i / 9) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(461 + Math.cos(a) * 15, 168 + Math.sin(a) * 15);
    ctx.lineTo(461 + Math.cos(a) * 22, 168 + Math.sin(a) * 22);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9a14a';
  font(ctx, 10, 'bold', SERIF);
  ctx.textAlign = 'center';
  ctx.fillText('SINAR TIMBAL · 1931', 461, 198);
  ctx.textAlign = 'left';
  // screw and platen (the platen drops a little when the bar is pulled)
  const drop = lever * 22;
  ctx.fillStyle = '#9aa0a8';
  ctx.fillRect(456, 186, 10, 40 + drop);
  ctx.fillStyle = iron(ctx, 412, 226, 512, 246);
  ctx.fillRect(412, 226 + drop, 98, 18);
  ctx.fillStyle = '#6a7078';
  ctx.fillRect(412, 226 + drop, 98, 3);
  // tympan frame and the bed with the forme
  ctx.fillStyle = '#3a3d44';
  ctx.fillRect(404, 300, 114, 30);
  ctx.fillStyle = state.flags.formeInked ? '#08080c' : '#7a7f88';
  ctx.fillRect(414, 306, 94, 18);
  // the forme's headline, backwards (and with a gap until the sort is set)
  ctx.fillStyle = state.flags.formeInked ? '#3a3a44' : '#1a1b1e';
  font(ctx, 11, 'bold', TYPE);
  const word = state.flags.sortSet ? state.puzzle.word : ` ${state.puzzle.word.slice(1)}`;
  drawMirroredText(ctx, word.split('').join(' '), 461, 319);
  if (!state.flags.sortSet) {
    ctx.fillStyle = '#c8372d';
    ctx.fillRect(486, 309, 8, 13);
  }
  if (state.flags.paperLoaded) {
    ctx.fillStyle = '#f3ead2';
    ctx.fillRect(410, 296, 102, 10);
  }
  // the bar (lever), swinging from the right cheek
  const a = -0.35 + lever * 1.05;
  ctx.save();
  ctx.translate(536, 214);
  ctx.rotate(a);
  ctx.fillStyle = iron(ctx, 0, -6, 0, 6);
  ctx.fillRect(0, -5, 74, 10);
  ctx.fillStyle = '#6b3f22';
  roundRect(ctx, 70, -8, 40, 16, 7);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,220,160,0.3)';
  ctx.fillRect(74, -6, 32, 3);
  ctx.restore();
  ctx.fillStyle = brass(ctx, 528, 206, 546, 222);
  ctx.beginPath();
  ctx.arc(536, 214, 8, 0, Math.PI * 2);
  ctx.fill();
  // the rounce (the crank that runs the bed in and out)
  const ra = state.anim.rounce ?? 0;
  ctx.save();
  ctx.translate(332, 338);
  ctx.rotate(ra);
  ctx.strokeStyle = '#2a2d33';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.moveTo(-18, 0); ctx.lineTo(18, 0);
  ctx.moveTo(0, -18); ctx.lineTo(0, 18);
  ctx.stroke();
  ctx.fillStyle = '#6b3f22';
  ctx.fillRect(14, -22, 8, 10);
  ctx.restore();
}

export function drawDrawerLock(ctx, state) {
  const open = state.anim.drawer;
  const x = 114;
  const y = 289;
  if (open > 0) {
    // the HEAD drawer slides out toward you
    const out = open * 22;
    ctx.fillStyle = '#1a0f07';
    ctx.fillRect(x, y, 172, 24);
    ctx.fillStyle = '#7a4c2a';
    ctx.fillRect(x - out * 0.4, y + out * 0.5, 172 + out * 0.8, 24 + out * 0.3);
    ctx.fillStyle = '#2a190c';
    ctx.fillRect(x - out * 0.4, y + out * 0.5 - 6, 172 + out * 0.8, 6);
    ctx.fillStyle = '#b89650';
    ctx.fillRect(x + 72, y + out * 0.5 + 10, 28, 6);
  }
  // padlock on the drawer's hasp
  const px = 200;
  const py = y + 12 + open * 26;
  ctx.strokeStyle = '#b8b8b8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (state.flags.drawerOpen) ctx.arc(px + 6, py - 6, 8, Math.PI, 0);
  else ctx.arc(px, py - 2, 8, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = brass(ctx, px - 12, py - 2, px + 12, py + 20);
  roundRect(ctx, px - 12, py - 2, 24, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#2a1a08';
  ctx.beginPath();
  ctx.arc(px, py + 8, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(px - 1, py + 8, 2, 7);
}

export function drawSafe(ctx, state) {
  const x = 18;
  const y = 330;
  const w = 136;
  const h = 170;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2 + 10, y + h + 4, 84, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#4c5a4a');
  body.addColorStop(1, '#1c241c');
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#2a332a';
  ctx.fillRect(x + w, y + 10, 12, h - 10);
  ctx.fillStyle = '#c9a14a';
  font(ctx, 10, 'bold', SERIF);
  ctx.textAlign = 'center';
  ctx.fillText('KERTAS · PAPER', x + w / 2, y + 18);
  ctx.textAlign = 'left';
  const open = state.anim.safe;
  if (open > 0) {
    ctx.fillStyle = '#0c0a08';
    ctx.fillRect(x + 12, y + 26, w - 24, h - 38);
    ctx.fillStyle = '#e8dcbc';
    if (!state.taken.safePaper) ctx.fillRect(x + 24, y + 110, 80, 10);
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(x + 12, y + 92, w - 24, 4);
  }
  // the door (swings toward the left as it opens)
  const dw = (w - 24) * (1 - open * 0.85);
  const door = ctx.createLinearGradient(x + 12, y + 26, x + 12 + dw, y + h - 12);
  door.addColorStop(0, '#5e6e5c');
  door.addColorStop(1, '#2c362c');
  ctx.fillStyle = door;
  ctx.fillRect(x + 12, y + 26, dw, h - 38);
  if (open < 0.5) {
    // keypad: 12 brass keys and a red lamp
    const kx = x + 40;
    const ky = y + 48;
    ctx.fillStyle = '#151a15';
    roundRect(ctx, kx - 8, ky - 10, 72, 96, 6);
    ctx.fill();
    ctx.fillStyle = state.anim.flash > 0 ? '#ff4a3a' : state.flags.safeOpen ? '#5aff7a' : '#7a1a12';
    ctx.beginPath();
    ctx.arc(kx + 28, ky - 2, 4, 0, Math.PI * 2);
    ctx.fill();
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = brass(ctx, 0, ky + r * 19, 0, ky + r * 19 + 14);
        roundRect(ctx, kx + c * 20, ky + 8 + r * 18, 16, 14, 3);
        ctx.fill();
      }
    }
    // the safe's big handle
    ctx.strokeStyle = '#b8b8b8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x + w - 30, y + 120, 12, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawDoor(ctx, state) {
  const open = state.anim.door;
  const x = 722;
  const y = 112;
  const w = 88;
  const h = 260;
  if (open > 0) {
    const light = ctx.createLinearGradient(x, y, x, y + h);
    light.addColorStop(0, '#b6c9e0');
    light.addColorStop(1, '#5a6e8a');
    ctx.fillStyle = light;
    ctx.fillRect(x, y, w, h);
  }
  const dw = w * (1 - open * 0.8);
  const g = ctx.createLinearGradient(x, y, x + dw, y);
  g.addColorStop(0, '#5a3a20');
  g.addColorStop(1, '#3a2412');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, dw, h);
  if (open > 0.2) return;
  ctx.strokeStyle = '#2a190c';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 10, y + 14, w - 20, 80);
  ctx.strokeRect(x + 10, y + 160, w - 20, 86);
  // the letter dial: a brass cylinder lock of five lettered rings
  drawDialCylinder(ctx, state, x + 6, y + 104, w - 12, 44);
  // handle
  ctx.fillStyle = brass(ctx, x + w - 22, y + 150, x + w - 8, y + 164);
  ctx.beginPath();
  ctx.arc(x + w - 16, y + 172, 7, 0, Math.PI * 2);
  ctx.fill();
}

export function drawDialCylinder(ctx, state, x, y, w, h) {
  ctx.fillStyle = brass(ctx, x, y, x, y + h);
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  const rings = state.dial ?? ['A', 'A', 'A', 'A', 'A'];
  const rw = (w - 8) / rings.length;
  for (let i = 0; i < rings.length; i++) {
    const rx = x + 4 + i * rw;
    const rg = ctx.createLinearGradient(0, y + 4, 0, y + h - 4);
    rg.addColorStop(0, '#3a2a10');
    rg.addColorStop(0.5, '#e8d090');
    rg.addColorStop(1, '#3a2a10');
    ctx.fillStyle = rg;
    ctx.fillRect(rx + 1, y + 4, rw - 2, h - 8);
    ctx.fillStyle = '#1a1006';
    font(ctx, Math.round(h * 0.42), 'bold', TYPE);
    ctx.textAlign = 'center';
    ctx.fillText(rings[i], rx + rw / 2, y + h / 2 + h * 0.15);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = state.flags.doorOpen ? '#5aff7a' : '#c8372d';
  ctx.fillRect(x + 4, y + h - 3, w - 8, 2);
}

export function drawBenchItems(ctx, state) {
  // ink tin
  const tx = 772;
  const ty = 386;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(tx + 22, ty + 28, 26, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  const tin = ctx.createLinearGradient(tx, 0, tx + 44, 0);
  tin.addColorStop(0, '#4a1a14');
  tin.addColorStop(0.4, '#a83a28');
  tin.addColorStop(1, '#3a120c');
  ctx.fillStyle = tin;
  ctx.fillRect(tx, ty, 44, 28);
  ctx.fillStyle = '#f0e0b8';
  ctx.fillRect(tx + 4, ty + 8, 36, 12);
  ctx.fillStyle = '#1a1010';
  font(ctx, 8, 'bold', SANS);
  ctx.fillText('TINTA', tx + 9, ty + 17);
  if (state.flags.tinOpen) {
    ctx.fillStyle = '#08080c';
    ctx.beginPath();
    ctx.ellipse(tx + 22, ty, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9a9a9a';
    ctx.beginPath();
    ctx.ellipse(tx + 58, ty + 24, 20, 5, 0.1, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#8a8f96';
    ctx.beginPath();
    ctx.ellipse(tx + 22, ty, 23, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0a0a0e';
    ctx.fillRect(tx + 2, ty - 1, 40, 3);
  }
  // palette knife
  if (!state.taken.knife) {
    ctx.save();
    ctx.translate(850, 404);
    ctx.rotate(-0.08);
    ctx.fillStyle = '#6b3f22';
    roundRect(ctx, -26, -3, 22, 7, 3);
    ctx.fill();
    ctx.fillStyle = '#c9ced4';
    ctx.fillRect(-4, -2, 32, 5);
    ctx.restore();
  }
  // the foreman's journal
  ctx.fillStyle = '#2a3a2a';
  ctx.save();
  ctx.translate(890, 394);
  ctx.rotate(0.12);
  ctx.fillRect(-18, -10, 36, 18);
  ctx.fillStyle = '#e8dcbc';
  ctx.fillRect(-18, 6, 36, 3);
  ctx.fillStyle = '#c9a14a';
  ctx.fillRect(-2, -10, 3, 18);
  ctx.restore();
}

export function drawApron(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.moveTo(852, 160); ctx.lineTo(884, 156); ctx.lineTo(900, 290); ctx.lineTo(846, 300);
  ctx.fill();
  const g = ctx.createLinearGradient(840, 150, 900, 290);
  g.addColorStop(0, '#5a4a36');
  g.addColorStop(1, '#2c2418');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(856, 152); ctx.lineTo(876, 150); ctx.lineTo(894, 284); ctx.lineTo(842, 292);
  ctx.fill();
  ctx.fillStyle = 'rgba(5,5,10,0.6)';
  ctx.beginPath();
  ctx.ellipse(866, 236, 10, 14, 0.2, 0, Math.PI * 2);
  ctx.ellipse(880, 262, 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // pocket
  ctx.strokeStyle = '#1a140c';
  ctx.lineWidth = 2;
  ctx.strokeRect(852, 206, 30, 22);
  if (!state.taken.rag) {
    ctx.fillStyle = '#b8a27a';
    ctx.fillRect(856, 200, 16, 8);
  }
  ctx.restore();
}
