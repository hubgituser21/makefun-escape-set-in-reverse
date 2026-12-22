// Hand-drawn (by code) pictures of every item, used in the inventory slots and in close-ups.

import { font, TYPE, SERIF, roundRect } from './text.js';

function brass(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#f6dc8a');
  g.addColorStop(0.5, '#c79a3c');
  g.addColorStop(1, '#7a5518');
  return g;
}

function drawKey(ctx, inky) {
  ctx.fillStyle = brass(ctx, -30, -10, 30, 10);
  ctx.beginPath();
  ctx.arc(-16, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-6, -4, 36, 8);
  ctx.fillRect(18, 4, 5, 8);
  ctx.fillRect(26, 4, 4, 10);
  ctx.fillStyle = '#2a1c0c';
  ctx.beginPath();
  ctx.arc(-16, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  if (inky) {
    ctx.fillStyle = 'rgba(8,8,12,0.88)';
    ctx.beginPath();
    ctx.ellipse(4, 0, 30, 11, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-20, 8, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(-2, -6, 14, 2);
  }
}

function drawKnife(ctx) {
  ctx.rotate(-0.5);
  ctx.fillStyle = '#6b3f22';
  roundRect(ctx, -34, -6, 26, 12, 4);
  ctx.fill();
  ctx.fillStyle = '#c9a14a';
  ctx.fillRect(-9, -5, 4, 10);
  const g = ctx.createLinearGradient(0, -6, 0, 6);
  g.addColorStop(0, '#e8eef2');
  g.addColorStop(1, '#7c8790');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-5, -5);
  ctx.lineTo(28, -5);
  ctx.quadraticCurveTo(36, 0, 28, 5);
  ctx.lineTo(-5, 5);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.fillRect(14, -5, 12, 4);
}

function drawRag(ctx) {
  ctx.fillStyle = '#b8a27a';
  ctx.beginPath();
  ctx.moveTo(-26, -14);
  ctx.quadraticCurveTo(0, -24, 24, -12);
  ctx.quadraticCurveTo(30, 8, 20, 20);
  ctx.quadraticCurveTo(-4, 26, -24, 16);
  ctx.quadraticCurveTo(-32, 0, -26, -14);
  ctx.fill();
  ctx.fillStyle = 'rgba(30,24,20,0.55)';
  ctx.beginPath();
  ctx.ellipse(6, 4, 10, 6, 0.5, 0, Math.PI * 2);
  ctx.ellipse(-12, -6, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,50,30,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, 10);
  ctx.quadraticCurveTo(0, 2, 18, 12);
  ctx.stroke();
}

function drawMirror(ctx) {
  ctx.fillStyle = '#4a2a16';
  roundRect(ctx, -5, 14, 10, 24, 3);
  ctx.fill();
  ctx.fillStyle = brass(ctx, -24, -30, 24, 16);
  ctx.beginPath();
  ctx.ellipse(0, -6, 24, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createLinearGradient(-18, -26, 18, 14);
  g.addColorStop(0, '#dff1ff');
  g.addColorStop(0.45, '#8fb0c8');
  g.addColorStop(1, '#3d5a70');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, -6, 19, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -16);
  ctx.lineTo(-2, -22);
  ctx.stroke();
}

function drawSort(ctx, letter) {
  const g = ctx.createLinearGradient(-14, -26, 14, 26);
  g.addColorStop(0, '#b9bdc4');
  g.addColorStop(1, '#55595f');
  ctx.fillStyle = g;
  ctx.fillRect(-13, -26, 26, 52);
  ctx.fillStyle = '#3a3d42';
  ctx.fillRect(-13, 8, 26, 3);
  ctx.fillStyle = '#16171a';
  font(ctx, 26, 'bold', SERIF);
  ctx.save();
  ctx.translate(0, -2);
  ctx.scale(-1, 1);
  ctx.textAlign = 'center';
  ctx.fillText(letter, 0, 0);
  ctx.restore();
}

function drawPaper(ctx) {
  ctx.fillStyle = '#d9ceb0';
  ctx.fillRect(-20, -26, 44, 54);
  ctx.fillStyle = '#f3ead2';
  ctx.fillRect(-24, -30, 44, 54);
  ctx.strokeStyle = 'rgba(120,100,70,0.5)';
  ctx.strokeRect(-24, -30, 44, 54);
}

function drawRoller(ctx, inked) {
  ctx.fillStyle = '#5a3a20';
  roundRect(ctx, -6, 6, 12, 28, 4);
  ctx.fill();
  ctx.strokeStyle = '#8a8f96';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(0, -6);
  ctx.moveTo(-26, -6);
  ctx.lineTo(26, -6);
  ctx.stroke();
  const g = ctx.createLinearGradient(0, -22, 0, -4);
  if (inked) {
    g.addColorStop(0, '#3a3a44');
    g.addColorStop(0.4, '#0b0b10');
    g.addColorStop(1, '#000');
  } else {
    g.addColorStop(0, '#d9a66a');
    g.addColorStop(1, '#8a5a2a');
  }
  ctx.fillStyle = g;
  roundRect(ctx, -26, -24, 52, 18, 8);
  ctx.fill();
  if (inked) {
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(-20, -20, 40, 2);
  }
}

function drawProof(ctx, word) {
  ctx.fillStyle = '#f3ead2';
  ctx.fillRect(-26, -32, 52, 64);
  ctx.fillStyle = '#1a1410';
  font(ctx, 8, 'bold', SERIF);
  ctx.textAlign = 'center';
  ctx.fillText('SUARA SINAR', 0, -22, 46);
  ctx.fillRect(-22, -19, 44, 1);
  ctx.fillStyle = '#b22a20';
  font(ctx, 13, 'bold', TYPE);
  ctx.fillText(word, 0, -4);
  ctx.fillStyle = 'rgba(30,24,20,0.6)';
  for (let i = 0; i < 6; i++) ctx.fillRect(-22, 4 + i * 4, i % 3 === 2 ? 30 : 44, 2);
  ctx.textAlign = 'left';
}

/** Draws item `id` centred on (cx, cy); `scale` 1 fits an 88px slot. */
export function drawItemIcon(ctx, id, cx, cy, scale, state) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  switch (id) {
    case 'knife': drawKnife(ctx); break;
    case 'key_inky': drawKey(ctx, true); break;
    case 'key': drawKey(ctx, false); break;
    case 'rag': drawRag(ctx); break;
    case 'mirror': drawMirror(ctx); break;
    case 'sort': drawSort(ctx, state.puzzle.sortLetter); break;
    case 'paper': drawPaper(ctx); break;
    case 'roller': drawRoller(ctx, false); break;
    case 'roller_inked': drawRoller(ctx, true); break;
    case 'proof': drawProof(ctx, state.puzzle.word); break;
    default: break;
  }
  ctx.restore();
}
