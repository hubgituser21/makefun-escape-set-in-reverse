// The still parts of the composing room, painted once into an offscreen canvas:
// walls, floorboards, the barred window, the poster, the type-case cabinet, the paper stacks,
// the waste basket, the workbench, the apron hook and the speaking tube.

import { ROOM } from './layout.js';
import { mulberry32 } from './seed.js';
import { font, SERIF, SANS, TYPE, letters, collectLetters } from './text.js';

export const BACK = { x0: 96, x1: 820, y0: 0, y1: 372 };
export const FLOOR_Y = 372;

/** Painted larger than it is shown, so the camera can lean in without blur. */
const PLATE_SCALE = 1.9;

let cache = null;
let staticLettering = [];

function plaster(ctx, rand, x, y, w, h, base, speck) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < (w * h) / 60; i++) {
    ctx.fillStyle = speck[Math.floor(rand() * speck.length)];
    ctx.globalAlpha = 0.05 + rand() * 0.08;
    const s = 1 + rand() * 3;
    ctx.fillRect(x + rand() * w, y + rand() * h, s, s);
  }
  ctx.globalAlpha = 1;
}

/** Engraver's strokes along the grain of a plank: long, slightly bowed, broken lines. */
function grain(ctx, rand, x, y, w, h, count, upright = false) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.lineWidth = 0.9;
  for (let i = 0; i < count; i++) {
    ctx.strokeStyle = `rgba(16,8,3,${0.35 + rand() * 0.4})`;
    const along = (upright ? h : w) * (0.15 + rand() * 0.45);
    const a = rand() * ((upright ? h : w) - along * 0.6);
    const b = rand() * (upright ? w : h);
    const bow = (rand() - 0.5) * 4;
    ctx.beginPath();
    if (upright) {
      ctx.moveTo(x + b, y + a);
      ctx.quadraticCurveTo(x + b + bow, y + a + along / 2, x + b, y + a + along);
    } else {
      ctx.moveTo(x + a, y + b);
      ctx.quadraticCurveTo(x + a + along / 2, y + b + bow, x + a + along, y + b);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawWalls(ctx, rand) {
  // back wall: limewashed harbour green, as Semarang's old print shops were, over an oxblood wainscot
  plaster(ctx, rand, BACK.x0, 0, BACK.x1 - BACK.x0, FLOOR_Y, '#4d7766', ['#2e4a40', '#6a9686', '#24382f', '#86ab98']);
  const stain = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  stain.addColorStop(0, 'rgba(20,12,6,0.5)');
  stain.addColorStop(0.5, 'rgba(0,0,0,0)');
  stain.addColorStop(1, 'rgba(20,12,6,0.35)');
  ctx.fillStyle = stain;
  ctx.fillRect(BACK.x0, 0, BACK.x1 - BACK.x0, FLOOR_Y);
  ctx.fillStyle = '#4a1c18';
  ctx.fillRect(BACK.x0, 286, BACK.x1 - BACK.x0, 86);
  ctx.fillStyle = '#5e2620';
  for (let x = BACK.x0 + 6; x < BACK.x1; x += 58) {
    ctx.fillRect(x, 294, 50, 70);
    grain(ctx, rand, x + 3, 297, 44, 64, 9, true);
  }
  ctx.fillStyle = '#b08a44';
  ctx.fillRect(BACK.x0, 282, BACK.x1 - BACK.x0, 6);

  // side walls in perspective, darker
  ctx.fillStyle = '#365a4c';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(BACK.x0, 0); ctx.lineTo(BACK.x0, FLOOR_Y); ctx.lineTo(0, 470);
  ctx.fill();
  ctx.fillStyle = '#31524a';
  ctx.beginPath();
  ctx.moveTo(916, 0); ctx.lineTo(BACK.x1, 0); ctx.lineTo(BACK.x1, FLOOR_Y); ctx.lineTo(916, 470);
  ctx.fill();
  // wainscot on side walls
  ctx.fillStyle = '#3a1612';
  ctx.beginPath();
  ctx.moveTo(0, 360); ctx.lineTo(BACK.x0, 284); ctx.lineTo(BACK.x0, FLOOR_Y); ctx.lineTo(0, 470);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(916, 360); ctx.lineTo(BACK.x1, 284); ctx.lineTo(BACK.x1, FLOOR_Y); ctx.lineTo(916, 470);
  ctx.fill();
  // corner shading
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(BACK.x0, 0); ctx.lineTo(BACK.x0, FLOOR_Y);
  ctx.moveTo(BACK.x1, 0); ctx.lineTo(BACK.x1, FLOOR_Y);
  ctx.stroke();
}

function drawFloor(ctx, rand) {
  ctx.fillStyle = '#5a3a20';
  ctx.beginPath();
  ctx.moveTo(0, 526); ctx.lineTo(0, 470); ctx.lineTo(BACK.x0, FLOOR_Y); ctx.lineTo(BACK.x1, FLOOR_Y); ctx.lineTo(916, 470); ctx.lineTo(916, 526);
  ctx.fill();
  // boards converging to the vanishing point above the press
  const vx = 458;
  const vy = 150;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 526); ctx.lineTo(0, 470); ctx.lineTo(BACK.x0, FLOOR_Y); ctx.lineTo(BACK.x1, FLOOR_Y); ctx.lineTo(916, 470); ctx.lineTo(916, 526);
  ctx.clip();
  for (let i = -16; i <= 16; i++) {
    const xb = vx + i * 70;
    const t = (FLOOR_Y - vy) / (526 - vy);
    ctx.strokeStyle = 'rgba(10,6,2,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(vx + (xb - vx) * t, FLOOR_Y);
    ctx.lineTo(xb, 526);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? 'rgba(90,60,30,0.18)' : 'rgba(0,0,0,0.12)';
    ctx.beginPath();
    ctx.moveTo(vx + (xb - vx) * t, FLOOR_Y);
    ctx.lineTo(vx + (xb + 70 - vx) * t, FLOOR_Y);
    ctx.lineTo(xb + 70, 526);
    ctx.lineTo(xb, 526);
    ctx.fill();
  }
  for (let y = FLOOR_Y + 14; y < 526; y += 16 + (y - FLOOR_Y) * 0.25) {
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 1;
    for (let k = 0; k < 6; k++) {
      const x = rand() * 916;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 20 + rand() * 30, y);
      ctx.stroke();
    }
  }
  // the boards' own figure
  for (let i = 0; i < 60; i++) {
    const xb = 40 + rand() * 836;
    const y0 = 378 + rand() * 120;
    const k = (y0 - vy) / (526 - vy);
    const y1 = Math.min(526, y0 + 14 + rand() * 40);
    const k1 = (y1 - vy) / (526 - vy);
    ctx.strokeStyle = 'rgba(12,6,2,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(vx + (xb - vx) * k, y0);
    ctx.lineTo(vx + (xb - vx) * k1, y1);
    ctx.stroke();
  }
  // ink stains on the floor
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = `rgba(5,5,10,${0.25 + rand() * 0.3})`;
    ctx.beginPath();
    ctx.ellipse(120 + rand() * 680, 395 + rand() * 120, 4 + rand() * 18, 2 + rand() * 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#20150b';
  ctx.fillRect(BACK.x0, FLOOR_Y - 4, BACK.x1 - BACK.x0, 6);
}

function drawWindow(ctx) {
  // a small barred window high on the left wall, cold moonlight behind it
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(22, 52); ctx.lineTo(76, 66); ctx.lineTo(76, 150); ctx.lineTo(22, 150);
  ctx.closePath();
  const g = ctx.createLinearGradient(22, 52, 76, 150);
  g.addColorStop(0, '#5f7fa8');
  g.addColorStop(1, '#1d2c44');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = 'rgba(220,235,255,0.8)';
  ctx.beginPath();
  ctx.arc(60, 82, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180,200,230,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(24 + i * 5, 60);
    ctx.lineTo(18 + i * 5, 150);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#151515';
  ctx.lineWidth = 4;
  for (const x of [36, 50, 64]) {
    ctx.beginPath();
    ctx.moveTo(x, 54 + (x - 22) * 0.26);
    ctx.lineTo(x, 150);
    ctx.stroke();
  }
  ctx.strokeStyle = '#2a1a0e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(22, 52); ctx.lineTo(76, 66); ctx.lineTo(76, 150); ctx.lineTo(22, 150); ctx.closePath();
  ctx.stroke();
}

function drawPoster(ctx) {
  ctx.save();
  ctx.translate(630, 26);
  ctx.rotate(0.02);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(4, 5, 86, 116);
  ctx.fillStyle = '#d8c6a0';
  ctx.fillRect(0, 0, 86, 116);
  ctx.fillStyle = '#9c2a20';
  ctx.fillRect(0, 0, 86, 24);
  letters(ctx, (c) => {
    c.textAlign = 'center';
    c.fillStyle = '#ffe9c4';
    font(c, 12.5, 'bold', SERIF);
    c.fillText('SINAR', 43, 11);
    c.fillText('TIMBAL', 43, 22);
    c.fillStyle = '#1c130c';
    font(c, 9.5, 'bold', SANS);
    c.fillText('SURAT KABAR', 43, 38);
    c.fillText('SEMARANG', 43, 49);
    font(c, 8.5, 'italic', SERIF);
    c.fillText('the truth,', 43, 101);
    font(c, 8, 'italic', SERIF);
    c.fillText('the right way round', 43, 111, 80);
  });
  // a sun of lead rays
  ctx.strokeStyle = '#9c2a20';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(43 + Math.cos(a) * 8, 74 + Math.sin(a) * 8);
    ctx.lineTo(43 + Math.cos(a) * 16, 74 + Math.sin(a) * 16);
    ctx.stroke();
  }
  ctx.fillStyle = '#c99a3a';
  ctx.beginPath();
  ctx.arc(43, 74, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCabinet(ctx, rand) {
  // the type-case cabinet: a slanted upper case of hundreds of compartments and a tier of drawers
  const x = 108;
  const w = 184;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(x + 8, 160, w, 214);
  ctx.fillStyle = '#5a3820';
  ctx.fillRect(x, 154, w, 218);
  // slanted case top (seen from the front, tilted toward you)
  ctx.fillStyle = '#7a5030';
  ctx.beginPath();
  ctx.moveTo(x - 6, 168); ctx.lineTo(x + w + 6, 168); ctx.lineTo(x + w - 2, 112); ctx.lineTo(x + 2, 112);
  ctx.fill();
  const cols = 22;
  const rows = 7;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t0 = r / rows;
      const t1 = (r + 1) / rows;
      const y0 = 114 + t0 * 52;
      const y1 = 114 + t1 * 52;
      const left0 = x + 4 - 8 * t0;
      const left1 = x + 4 - 8 * t1;
      const span0 = w - 8 + 16 * t0;
      const span1 = w - 8 + 16 * t1;
      const wide = c % 7 === 3 ? 2 : 1;
      if (c % 7 === 4) continue;
      const a0 = left0 + (span0 * c) / cols;
      const b0 = left0 + (span0 * (c + wide)) / cols;
      const a1 = left1 + (span1 * c) / cols;
      const b1 = left1 + (span1 * (c + wide)) / cols;
      ctx.fillStyle = '#1e140c';
      ctx.beginPath();
      ctx.moveTo(a0 + 1, y0 + 1); ctx.lineTo(b0 - 1, y0 + 1); ctx.lineTo(b1 - 1, y1 - 1); ctx.lineTo(a1 + 1, y1 - 1);
      ctx.fill();
      // lead sorts glinting inside
      ctx.fillStyle = `rgba(170,175,185,${0.2 + rand() * 0.4})`;
      ctx.fillRect((a1 + b1) / 2 - 2, y1 - 4, 3 + rand() * 2, 2);
    }
  }
  // second case standing on the cabinet's ledge
  ctx.fillStyle = '#6a4428';
  ctx.fillRect(x + 6, 172, w - 12, 30);
  for (let c = 0; c < 16; c++) {
    for (let r = 0; r < 2; r++) {
      ctx.fillStyle = '#1e140c';
      ctx.fillRect(x + 10 + c * ((w - 20) / 16), 176 + r * 13, (w - 20) / 16 - 2, 11);
    }
  }
  // drawers
  for (let i = 0; i < 6; i++) {
    const y = 208 + i * 27;
    ctx.fillStyle = i === 3 ? '#6e4426' : '#62401f';
    ctx.fillRect(x + 6, y, w - 12, 24);
    ctx.strokeStyle = '#2a190c';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 6, y, w - 12, 24);
    grain(ctx, rand, x + 9, y + 2, w - 18, 20, 7);
    ctx.fillStyle = '#b89650';
    ctx.fillRect(x + w / 2 - 14, y + 9, 28, 6);
    if (i > 3) continue; // the safe stands in front of the last two labels
    ctx.fillStyle = '#e8d8b0';
    ctx.fillRect(x + 18, y + 7, 26, 10);
    if (i === 3) continue; // the HEAD drawer moves, so props.js letters it
    letters(ctx, (c) => {
      c.fillStyle = '#1c130c';
      font(c, 9, 'bold', TYPE);
      c.fillText(['A–F', 'G–L', 'M–R', 'HEAD', 'S–Z', '0–9'][i], x + 22, y + 15);
    });
  }
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(x - 4, 368, w + 8, 6);
}

function drawDryingLine(ctx, rand) {
  // proofs pegged on a string to dry, their print showing through backwards
  ctx.strokeStyle = '#1a120a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(100, 50);
  ctx.quadraticCurveTo(195, 66, 290, 52);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const x = 112 + i * 36;
    const y = 54 + Math.sin((i / 4) * Math.PI) * 10;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rand() - 0.5) * 0.12);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(3, 3, 30, 40);
    ctx.fillStyle = i % 2 ? '#e4d6b4' : '#d8c8a2';
    ctx.fillRect(0, 0, 30, 40);
    ctx.fillStyle = 'rgba(40,30,25,0.55)';
    ctx.fillRect(24 - 18, 5, 18, 4);
    for (let r = 0; r < 5; r++) ctx.fillRect(4 + (r % 2) * 4, 13 + r * 5, 22 - (r % 2) * 4, 2);
    ctx.fillStyle = '#7a5a2a';
    ctx.fillRect(12, -3, 5, 7);
    ctx.restore();
  }
}

function drawInkShelf(ctx, rand) {
  // a shelf of ink tins and jars between the press and the door
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(616, 200, 96, 8);
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(612, 192, 96, 8);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(620, 200, 6, 14);
  ctx.fillRect(694, 200, 6, 14);
  const colours = ['#a83a28', '#2a3a6a', '#1a1a1a', '#c99a3a', '#2a5a3a'];
  let x = 616;
  for (let i = 0; i < 6; i++) {
    const w = 10 + Math.floor(rand() * 6);
    const h = 14 + Math.floor(rand() * 12);
    ctx.fillStyle = colours[i % colours.length];
    ctx.fillRect(x, 192 - h, w, h);
    ctx.fillStyle = 'rgba(255,214,200,0.5)';
    ctx.fillRect(x + 2, 192 - h + 4, w - 4, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(x + 1, 192 - h, 2, h);
    x += w + 3;
  }
}

function drawStool(ctx) {
  // the foreman's stool, and his peci on it, grey with dust
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(214, 502, 44, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a06a38';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(186, 446); ctx.lineTo(176, 502);
  ctx.moveTo(242, 446); ctx.lineTo(252, 502);
  ctx.moveTo(206, 450); ctx.lineTo(204, 498);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(182, 478); ctx.lineTo(246, 478);
  ctx.stroke();
  ctx.fillStyle = '#d09050';
  ctx.beginPath();
  ctx.ellipse(214, 446, 40, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(174, 446, 80, 6);
  // the peci
  ctx.fillStyle = '#26232a';
  ctx.beginPath();
  ctx.moveTo(196, 442); ctx.lineTo(198, 424);
  ctx.quadraticCurveTo(214, 418, 230, 424);
  ctx.lineTo(232, 442);
  ctx.quadraticCurveTo(214, 446, 196, 442);
  ctx.fill();
  ctx.fillStyle = 'rgba(190,180,160,0.35)';
  ctx.fillRect(199, 423, 30, 4);
}

function drawPaperStack(ctx, rand) {
  // a ream of newsprint on the floor beside the press, tied with red tape
  const x = 662;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(x + 40, 420, 48, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 11; i++) {
    const y = 414 - i * 3.4;
    ctx.fillStyle = i % 2 ? '#ece0c2' : '#d8caa6';
    ctx.fillRect(x + (rand() - 0.5) * 5, y, 74, 3.4);
  }
  ctx.fillStyle = '#b0302a';
  ctx.fillRect(x + 30, 380, 5, 38);
  ctx.fillRect(x, 396, 74, 3);
}

function drawBasket(ctx) {
  ctx.save();
  ctx.translate(418, 50);
  const x = 262;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(x + 24, 446, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a08050';
  ctx.beginPath();
  ctx.moveTo(x, 396); ctx.lineTo(x + 48, 396); ctx.lineTo(x + 42, 446); ctx.lineTo(x + 6, 446);
  ctx.fill();
  ctx.strokeStyle = '#3a2e1c';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 4 + i * 7, 396);
    ctx.lineTo(x + 8 + i * 5.5, 446);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8dcbc';
  for (const [dx, dy, r] of [[12, 392, 9], [28, 388, 10], [40, 394, 7]]) {
    ctx.beginPath();
    ctx.arc(x + dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(40,30,20,0.6)';
  ctx.beginPath();
  ctx.moveTo(x + 20, 386); ctx.lineTo(x + 34, 392);
  ctx.stroke();
  ctx.restore();
}

function drawBench(ctx) {
  // the workbench in the right foreground
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(838, 520, 100, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(756, 430, 12, 96);
  ctx.fillRect(896, 430, 12, 96);
  const top = ctx.createLinearGradient(0, 404, 0, 432);
  top.addColorStop(0, '#e0a060');
  top.addColorStop(1, '#a86c38');
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(742, 412); ctx.lineTo(916, 404); ctx.lineTo(916, 432); ctx.lineTo(742, 436);
  ctx.fill();
  ctx.fillStyle = '#6a4222';
  ctx.fillRect(742, 434, 174, 12);
  ctx.fillStyle = 'rgba(5,5,10,0.6)';
  ctx.beginPath();
  ctx.ellipse(800, 420, 16, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawApronHook(ctx) {
  // brass hook on the right wall, the apron hanging from it is drawn by props (it can be searched)
  ctx.fillStyle = '#b89650';
  ctx.beginPath();
  ctx.arc(866, 150, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawSpeakingTube(ctx) {
  // brass speaking tube down the left wall, ending in a mouthpiece
  const g = ctx.createLinearGradient(30, 0, 48, 0);
  g.addColorStop(0, '#6a4a18');
  g.addColorStop(0.5, '#e0b860');
  g.addColorStop(1, '#5a3a10');
  ctx.strokeStyle = g;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(40, 0);
  ctx.lineTo(40, 176);
  ctx.quadraticCurveTo(40, 196, 56, 204);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = '#c9a14a';
  ctx.beginPath();
  ctx.ellipse(64, 210, 12, 18, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#120c06';
  ctx.beginPath();
  ctx.ellipse(66, 211, 7, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d8b0';
  ctx.fillRect(28, 232, 46, 16);
  letters(ctx, (c) => {
    c.fillStyle = '#1c130c';
    font(c, 9.5, 'bold', SANS);
    c.fillText('MANDOR', 32, 243.5);
  });
}

function drawDoorFrame(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(712, 104, 108, 270);
  ctx.fillStyle = '#2c1c0e';
  ctx.fillRect(714, 104, 104, 268);
  ctx.fillStyle = '#0d0805';
  ctx.fillRect(722, 112, 88, 260);
  ctx.fillStyle = '#e0d0a8';
  ctx.fillRect(738, 86, 58, 14);
  letters(ctx, (c) => {
    c.fillStyle = '#1c130c';
    font(c, 8, 'bold', SANS);
    c.textAlign = 'center';
    c.fillText('KELUAR · EXIT', 767, 96);
  });
}

export function paintStaticRoom() {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(ROOM.w * PLATE_SCALE);
  canvas.height = Math.round(ROOM.h * PLATE_SCALE);
  const ctx = canvas.getContext('2d');
  ctx.scale(PLATE_SCALE, PLATE_SCALE);
  const rand = mulberry32(1958);
  staticLettering = collectLetters(ctx, () => paintAll(ctx, rand));
  return canvas;
}

function paintAll(ctx, rand) {
  drawWalls(ctx, rand);
  drawFloor(ctx, rand);
  drawWindow(ctx);
  drawPoster(ctx);
  drawDoorFrame(ctx);
  drawDryingLine(ctx, rand);
  drawCabinet(ctx, rand);
  drawInkShelf(ctx, rand);
  drawStool(ctx);
  drawPaperStack(ctx, rand);
  drawBasket(ctx);
  drawBench(ctx);
  drawApronHook(ctx);
  drawSpeakingTube(ctx);
}

export function staticRoom() {
  if (!cache) cache = paintStaticRoom();
  return cache;
}

/** The signs, labels and poster lines of the still room, to be inked after printing. */
export function staticLetters() {
  return staticLettering;
}
