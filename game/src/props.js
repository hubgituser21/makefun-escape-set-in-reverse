// The parts of the room that change as you play, drawn every frame in room-local coordinates:
// the composing stick with its backwards line, the clock, the iron hand press, the padlocked drawer,
// the paper safe with its keypad, the door with its letter dial, and the things on the workbench.

import { font, fitText, SERIF, SANS, TYPE, roundRect, drawMirroredText, letters } from './text.js';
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
  // typeset right-to-left and mirrored: the line reads backwards from the room
  const reversed = [...line].reverse().join('');
  letters(ctx, (c) => {
    c.fillStyle = '#0b0c0e';
    font(c, 18, 'bold', TYPE);
    for (let i = 0; i < reversed.length; i++) drawMirroredText(c, reversed[i], x + 8 + i * cell + cell / 2, y + 28);
  });
}

/** The compositor's hand mirror, hung under the stick once it has been read. */
const GLASS = { cx: 452, cy: 121, rx: 170, ry: 61 };

function glassPath(ctx, grow = 0) {
  const { cx, cy, rx, ry } = GLASS;
  // a squarish oval: more glass for the words than a plain ellipse
  ctx.beginPath();
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const c = Math.cos(a);
    const n = Math.sin(a);
    const x = cx + Math.sign(c) * Math.abs(c) ** 0.72 * (rx + grow);
    const y = cy + Math.sign(n) * Math.abs(n) ** 0.72 * (ry + grow);
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.closePath();
}

export function drawHandMirror(ctx, state) {
  if (!state.flags.mirrorRead) return;
  const { cx, cy, rx, ry } = GLASS;
  // turned wooden handle with a brass ferrule, down to the left
  ctx.save();
  ctx.translate(cx - rx + 20, cy + ry - 16);
  ctx.rotate(-0.72);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, -92, 2, 92, 22, 10);
  ctx.fill();
  const wood = ctx.createLinearGradient(0, -10, 0, 10);
  wood.addColorStop(0, '#d08a4a');
  wood.addColorStop(0.45, '#8a4c22');
  wood.addColorStop(1, '#3a1e0c');
  ctx.fillStyle = wood;
  roundRect(ctx, -98, -10, 84, 20, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(40,18,6,0.8)';
  for (const k of [-78, -70, -34]) ctx.fillRect(k, -10, 3, 20);
  ctx.fillStyle = brass(ctx, 0, -13, 0, 13);
  ctx.fillRect(-18, -13, 22, 26);
  ctx.restore();
  // its shadow on the wall
  ctx.save();
  ctx.translate(9, 11);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  glassPath(ctx, 10);
  ctx.fill();
  ctx.restore();
  // brass frame: outer roll, dark groove, inner lip
  ctx.fillStyle = brass(ctx, cx - rx, cy - ry - 11, cx - rx + 60, cy + ry + 11);
  glassPath(ctx, 11);
  ctx.fill();
  ctx.fillStyle = '#4a2f0c';
  glassPath(ctx, 5);
  ctx.fill();
  ctx.fillStyle = '#f7dd94';
  glassPath(ctx, 3);
  ctx.fill();
  // studs round the frame
  ctx.fillStyle = '#6a4612';
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + 0.05;
    const c = Math.cos(a);
    const n = Math.sin(a);
    ctx.beginPath();
    ctx.arc(cx + Math.sign(c) * Math.abs(c) ** 0.72 * (rx + 8), cy + Math.sign(n) * Math.abs(n) ** 0.72 * (ry + 8), 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // the glass, holding the lit room: lamp, stick and wall, turned round
  ctx.save();
  glassPath(ctx);
  ctx.clip();
  const glass = ctx.createRadialGradient(cx + 60, cy - 26, 8, cx, cy, rx * 1.15);
  glass.addColorStop(0, '#fffdf0');
  glass.addColorStop(0.55, '#f6e6b8');
  glass.addColorStop(1, '#b98f4c');
  ctx.fillStyle = glass;
  ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  // the reflected stick, steel ends and all
  ctx.fillStyle = 'rgba(96,88,70,0.85)';
  ctx.fillRect(cx - rx, cy - 42, rx * 2, 4);
  ctx.fillRect(cx - rx, cy - 3, rx * 2, 4);
  // streaks of light
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (const [dx, wide] of [[104, 20], [134, 7]]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy - ry); ctx.lineTo(cx + dx + wide, cy - ry);
    ctx.lineTo(cx + dx + wide - 52, cy + ry); ctx.lineTo(cx + dx - 52, cy + ry);
    ctx.fill();
  }
  ctx.restore();
}

/** The words in the glass, the right way round. Inked over the printed picture so they stay sharp. */
export function drawMirrorWords(ctx, state) {
  if (!state.flags.mirrorRead || state.overlay?.kind === 'ending') return;
  const { cx, cy } = GLASS;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#17120c';
  fitText(ctx, stickLine(state), cx, cy - 14, 304, 24, 'bold', TYPE);
  ctx.fillStyle = '#b3241a';
  font(ctx, 46, 'bold', TYPE);
  ctx.fillText(codeString(state), cx, cy + 43);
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

/** A toothed gear, turned by `angle`. */
function gear(ctx, x, y, r, teeth, angle, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 ? r : r + 5;
    const a2 = a + Math.PI / (teeth * 2);
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    ctx.lineTo(Math.cos(a2) * rr, Math.sin(a2) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,210,220,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, r - 4, Math.PI * 1.05, Math.PI * 1.6);
  ctx.stroke();
  ctx.fillStyle = '#111318';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = brass(ctx, -6, -6, 6, 6);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Cast iron: a dark body with a lit left edge (the lamp is to the left) and a deep right edge. */
function castIron(ctx, path, x0, x1, y0, y1) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, '#93a3ae');
  g.addColorStop(0.10, '#6c7c88');
  g.addColorStop(0.32, '#44525d');
  g.addColorStop(0.75, '#2a353e');
  g.addColorStop(1, '#151c22');
  ctx.fillStyle = g;
  ctx.beginPath();
  path();
  ctx.fill();
  const v = ctx.createLinearGradient(0, y0, 0, y1);
  v.addColorStop(0, 'rgba(190,220,235,0.16)');
  v.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = v;
  ctx.beginPath();
  path();
  ctx.fill();
}

/** `drop` sets the press low enough on the floor for the mirror to hang clear above its crown. */
export const PRESS = { cx: 470, drop: 50, pivot: { x: 580, y: 228 }, bar: 118 };

/** The iron hand press, the heart of the room: crown with the shop's name, cheeks, platen, bed, bar, gears. */
export function drawPress(ctx, state) {
  ctx.save();
  ctx.translate(0, PRESS.drop);
  paintPress(ctx, state);
  ctx.restore();
}

function paintPress(ctx, state) {
  const lever = state.anim.lever; // 0 rest .. 1 pulled
  const cx = PRESS.cx;
  // hard shadows: on the floor (cast down and to the right) and on the wainscot behind
  ctx.fillStyle = 'rgba(6,3,2,0.55)';
  ctx.beginPath();
  ctx.moveTo(286, 436); ctx.lineTo(654, 436); ctx.lineTo(706, 470); ctx.lineTo(330, 470);
  ctx.fill();
  ctx.fillStyle = 'rgba(6,3,2,0.32)';
  ctx.beginPath();
  ctx.moveTo(372, 188); ctx.lineTo(612, 188); ctx.lineTo(612, 336); ctx.lineTo(372, 336);
  ctx.fill();
  // base beam and claw feet
  castIron(ctx, () => {
    ctx.moveTo(290, 420); ctx.lineTo(650, 420); ctx.lineTo(664, 440); ctx.lineTo(276, 440);
  }, 276, 664, 420, 440);
  ctx.fillStyle = '#7a828c';
  ctx.fillRect(290, 420, 360, 2);
  // legs
  for (const lx of [318, 598]) {
    castIron(ctx, () => {
      ctx.moveTo(lx, 350); ctx.lineTo(lx + 26, 350); ctx.lineTo(lx + 30, 422); ctx.lineTo(lx - 4, 422);
    }, lx - 4, lx + 30, 350, 422);
  }
  // the ribs: long rails the bed runs along, with rivets
  castIron(ctx, () => ctx.rect(250, 334, 446, 18), 250, 696, 334, 352);
  ctx.fillStyle = '#9aa3ad';
  ctx.fillRect(250, 334, 446, 2);
  ctx.fillStyle = '#c9a14a';
  for (let x = 262; x < 690; x += 36) {
    ctx.beginPath();
    ctx.arc(x, 344, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // cheeks: two heavy uprights, wider at the foot
  castIron(ctx, () => {
    ctx.moveTo(360, 186); ctx.lineTo(392, 186); ctx.quadraticCurveTo(386, 270, 400, 334); ctx.lineTo(348, 334); ctx.quadraticCurveTo(364, 270, 360, 186);
  }, 348, 400, 186, 334);
  castIron(ctx, () => {
    ctx.moveTo(548, 186); ctx.lineTo(580, 186); ctx.quadraticCurveTo(576, 270, 592, 334); ctx.lineTo(540, 334); ctx.quadraticCurveTo(554, 270, 548, 186);
  }, 540, 592, 186, 334);
  ctx.strokeStyle = 'rgba(190,200,210,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(361, 190); ctx.quadraticCurveTo(366, 270, 351, 330);
  ctx.moveTo(549, 190); ctx.quadraticCurveTo(556, 270, 543, 330);
  ctx.stroke();
  // crown: an arched head casting with the shop's name raised on its face
  castIron(ctx, () => {
    ctx.moveTo(340, 198); ctx.lineTo(600, 198); ctx.lineTo(592, 168); ctx.quadraticCurveTo(cx, 136, 348, 168);
  }, 340, 600, 140, 198);
  ctx.strokeStyle = 'rgba(210,215,225,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(350, 168); ctx.quadraticCurveTo(cx, 138, 590, 168);
  ctx.stroke();
  ctx.fillStyle = '#0e0f12';
  ctx.fillRect(340, 196, 260, 4);
  letters(ctx, (c) => {
    c.textAlign = 'center';
    font(c, 21, 'bold', SERIF);
    c.fillStyle = '#0a0806';
    c.fillText('SINAR TIMBAL', cx + 1.5, 180.5);
    c.fillStyle = '#ffd684';
    c.fillText('SINAR TIMBAL', cx, 179);
    font(c, 10, 'bold', SANS);
    c.fillText('SEMARANG · 1931', cx, 193);
  });
  // toggle and piston down to the platen, which drops when the bar is pulled
  const drop = lever * 24;
  const piston = ctx.createLinearGradient(cx - 9, 0, cx + 9, 0);
  piston.addColorStop(0, '#c8ced6');
  piston.addColorStop(0.4, '#7a828c');
  piston.addColorStop(1, '#2a2e34');
  ctx.fillStyle = piston;
  ctx.fillRect(cx - 9, 200, 18, 40 + drop);
  castIron(ctx, () => ctx.rect(400, 240 + drop, 140, 22), 400, 540, 240, 262);
  ctx.fillStyle = '#a8b0ba';
  ctx.fillRect(400, 240 + drop, 140, 2);
  ctx.fillStyle = '#0a0b0d';
  ctx.fillRect(400, 260 + drop, 140, 2);
  // the bed and the forme in its chase
  castIron(ctx, () => ctx.rect(378, 304, 184, 30), 378, 562, 304, 334);
  ctx.fillStyle = '#8a929c';
  ctx.fillRect(378, 304, 184, 2);
  ctx.fillStyle = '#4a4e56';
  ctx.fillRect(392, 308, 156, 22);
  ctx.fillStyle = state.flags.formeInked ? '#0a0a0e' : '#9aa0a8';
  ctx.fillRect(398, 311, 144, 16);
  const word = state.flags.sortSet ? state.puzzle.word : ` ${state.puzzle.word.slice(1)}`;
  letters(ctx, (c) => {
    c.fillStyle = state.flags.formeInked ? '#8a8f9a' : '#0b0c0e';
    font(c, 14, 'bold', TYPE);
    drawMirroredText(c, word.split('').join(' '), cx, 324);
  });
  if (!state.flags.sortSet) {
    ctx.fillStyle = '#d8372d';
    ctx.fillRect(496, 313, 9, 13);
  }
  if (state.flags.paperLoaded) {
    ctx.fillStyle = '#f6eed8';
    ctx.fillRect(392, 298, 156, 8);
  }
  // the rounce wheel, and the pinion it turns
  const ra = state.anim.rounce ?? 0;
  gear(ctx, 318, 314, 12, 9, -ra * 2.3, '#2a2e34');
  ctx.save();
  ctx.translate(296, 340);
  ctx.rotate(ra);
  ctx.strokeStyle = '#30343b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(200,210,220,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 28, Math.PI * 1.0, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#7a4a26';
  roundRect(ctx, 20, -30, 10, 18, 4);
  ctx.fill();
  ctx.restore();
  // the bar, swinging from a geared boss on the right cheek
  const { x: px, y: py } = PRESS.pivot;
  const a = 0.12 + lever * 1.05;
  gear(ctx, px, py, 20, 12, a * 1.5, '#23272d');
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(a);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(4, 6, PRESS.bar - 30, 8);
  const rod = ctx.createLinearGradient(0, -6, 0, 6);
  rod.addColorStop(0, '#b8c0ca');
  rod.addColorStop(0.5, '#4a5058');
  rod.addColorStop(1, '#16181c');
  ctx.fillStyle = rod;
  ctx.fillRect(0, -6, PRESS.bar - 32, 12);
  const grip = ctx.createLinearGradient(0, -9, 0, 9);
  grip.addColorStop(0, '#b0703e');
  grip.addColorStop(1, '#4a2410');
  ctx.fillStyle = grip;
  roundRect(ctx, PRESS.bar - 38, -9, 40, 18, 8);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = brass(ctx, px - 8, py - 8, px + 8, py + 8);
  ctx.beginPath();
  ctx.arc(px, py, 7, 0, Math.PI * 2);
  ctx.fill();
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
  // its paper label rides with it
  const ly = y + open * 11;
  ctx.fillStyle = '#e8d8b0';
  ctx.fillRect(x + 12, ly + 6, 30, 11);
  letters(ctx, (c) => {
    c.fillStyle = '#9a1d14';
    font(c, 10, 'bold', TYPE);
    c.fillText('HEAD', x + 15, ly + 15);
  });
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
  const x = 22;
  const y = 318;
  const w = 140;
  const h = 166;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2 + 10, y + h + 4, 84, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#6d8a78');
  body.addColorStop(1, '#33463b');
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#22302a';
  ctx.fillRect(x + w, y + 10, 12, h - 10);
  letters(ctx, (c) => {
    c.fillStyle = '#ffd684';
    font(c, 11, 'bold', SERIF);
    c.textAlign = 'center';
    c.fillText('KERTAS · PAPER', x + w / 2, y + 18);
  });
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
  door.addColorStop(0, '#86a491');
  door.addColorStop(1, '#48604f');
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
    // dawn over the harbour roofs of Semarang
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, '#1d2848');
    sky.addColorStop(0.35, '#6a4256');
    sky.addColorStop(0.65, '#b8622c');
    sky.addColorStop(1, '#f0b850');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const sun = ctx.createRadialGradient(x + 62, y + 176, 17, x + 62, y + 176, 66);
    sun.addColorStop(0, 'rgba(255,240,170,1)');
    sun.addColorStop(0.06, 'rgba(255,190,90,0.55)');
    sun.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#120a10';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    // tiled roofs, stepping down to the harbour, and a mosque's small dome
    for (const [dx, dy] of [[0, 196], [16, 180], [34, 200], [38, 214], [52, 214], [52, 206], [56, 199], [60, 206], [60, 216], [72, 204], [88, 216]]) ctx.lineTo(x + dx, y + dy);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    // a coconut palm, black against the light
    ctx.strokeStyle = '#120a10';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 200);
    ctx.quadraticCurveTo(x + 32, y + 150, x + 24, y + 112);
    ctx.stroke();
    ctx.lineWidth = 2.4;
    for (const [ex, ey, cx2, cy2] of [[-20, 12, -12, -10], [-15, -10, -8, -14], [4, -20, 0, -12], [20, -6, 12, -14], [22, 14, 16, -8], [8, 20, 10, 2]]) {
      ctx.beginPath();
      ctx.moveTo(x + 24, y + 112);
      ctx.quadraticCurveTo(x + 24 + cx2, y + 112 + cy2, x + 24 + ex, y + 112 + ey);
      ctx.stroke();
    }
    ctx.restore();
  }
  const dw = w * (1 - open * 0.8);
  const g = ctx.createLinearGradient(x, y, x + dw, y);
  g.addColorStop(0, '#7a4e2a');
  g.addColorStop(1, '#55341a');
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
    letters(ctx, (c) => {
      c.fillStyle = '#120a04';
      font(c, Math.round(h * 0.46), 'bold', TYPE);
      c.textAlign = 'center';
      c.fillText(rings[i], rx + rw / 2, y + h / 2 + h * 0.15);
    });
  }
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
  letters(ctx, (c) => {
    c.fillStyle = '#1c130c';
    font(c, 9.5, 'bold', SANS);
    c.fillText('TINTA', tx + 7, ty + 17.5);
  });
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
  g.addColorStop(0, '#9a8258');
  g.addColorStop(1, '#5c4a2c');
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
