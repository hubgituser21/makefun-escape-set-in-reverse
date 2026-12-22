// The iron hand press: the forme on its bed (set backwards, one sort missing from the headline),
// the three things a proof needs, and the proof sheet it prints once the bar is pulled.

import { CARD } from './layout.js';
import { font, roundRect, SANS, TYPE, SERIF, drawMirroredText, drawWrapped } from './text.js';
import { INK, FADED, RED, GREEN } from './inks.js';
import { drawCard } from './overlays.js';
import { proofHeadline } from './clues.js';
import { heldItem, hasItem } from './inventory.js';
import { HOTSPOTS } from './hotspots.js';

function check(ctx, done, label, x, y) {
  ctx.fillStyle = done ? GREEN : FADED;
  roundRect(ctx, x, y - 20, 28, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#fff3d8';
  font(ctx, 20, 'bold', SANS);
  ctx.fillText(done ? '✓' : '·', x + 7, y + 1);
  ctx.fillStyle = done ? GREEN : INK;
  font(ctx, 18, 'bold', SANS);
  ctx.fillText(label, x + 40, y);
}

export const pressView = {
  draw(ctx, state) {
    const f = state.flags;
    drawCard(ctx, 'THE PRESS BED · TOMORROW’S FORME', 'Set backwards, as every forme is. The headline has a hole in it.');
    // the chase full of type, seen from above
    const cx = CARD.x + 30;
    const cy = CARD.y + 84;
    ctx.fillStyle = '#3a3d44';
    roundRect(ctx, cx, cy, 470, 370, 8);
    ctx.fill();
    ctx.fillStyle = f.formeInked ? '#0c0c10' : '#7e838c';
    ctx.fillRect(cx + 18, cy + 18, 434, 334);
    const ink = f.formeInked ? '#2e2e38' : '#1a1b1e';
    ctx.fillStyle = ink;
    font(ctx, 24, 'bold', SERIF);
    drawMirroredText(ctx, 'SUARA SINAR', cx + 235, cy + 58);
    font(ctx, 12, 'bold', SANS);
    drawMirroredText(ctx, 'SEMARANG · 23 DECEMBER 1958 · LAST EDITION', cx + 235, cy + 82);
    font(ctx, 15, 'bold', SERIF);
    drawMirroredText(ctx, 'THE PRESS ROOM DOOR KNOWS ONE WORD', cx + 235, cy + 118);
    // the word line, one sort missing until it is set
    const word = state.puzzle.word;
    font(ctx, 40, 'bold', TYPE);
    for (let i = 0; i < word.length; i++) {
      const slot = word.length - 1 - i; // backwards on the bed
      const x = cx + 235 + (slot - (word.length - 1) / 2) * 44;
      if (i === 0 && !f.sortSet) {
        ctx.strokeStyle = '#c8372d';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(x - 18, cy + 138, 36, 50);
        ctx.setLineDash([]);
        continue;
      }
      ctx.fillStyle = ink;
      drawMirroredText(ctx, word[i], x, cy + 180);
    }
    ctx.fillStyle = f.formeInked ? 'rgba(50,50,60,0.9)' : 'rgba(30,30,34,0.55)';
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 2; c++) ctx.fillRect(cx + 40 + c * 210, cy + 214 + r * 14, r % 4 === 3 ? 120 : 180, 6);
    }
    // what the press still needs
    const rx = CARD.x + 530;
    ctx.fillStyle = INK;
    font(ctx, 18, 'bold', SERIF);
    ctx.fillText('A PROOF NEEDS:', rx, CARD.y + 116);
    check(ctx, f.sortSet, `The missing sort “${state.puzzle.sortLetter}”`, rx, CARD.y + 160);
    check(ctx, f.formeInked, 'Ink on the forme', rx, CARD.y + 204);
    check(ctx, f.paperLoaded || f.proofPulled, 'Paper on the tympan', rx, CARD.y + 248);
    check(ctx, f.proofPulled, 'Pull the bar', rx, CARD.y + 292);
    ctx.fillStyle = FADED;
    font(ctx, 15, 'normal', SERIF);
    drawWrapped(ctx, `Ink left in the tin: ${state.ink}. Hold an item and click the forme to use it; then pull the bar of the press.`, rx, CARD.y + 340, 280, 20);
    const held = heldItem(state);
    if (held) {
      ctx.fillStyle = RED;
      font(ctx, 15, 'bold', SANS);
      ctx.fillText('IN HAND — click the forme to use it', rx, CARD.y + 430);
    }
  },
  click(state, x, y) {
    if (x > CARD.x + 30 && x < CARD.x + 500 && y > CARD.y + 84 && y < CARD.y + 454 && heldItem(state)) {
      HOTSPOTS.find((h) => h.id === 'forme').act(state, heldItem(state));
    }
  },
};

export const proofView = {
  draw(ctx, state) {
    const p = proofHeadline(state);
    drawCard(ctx, 'THE PROOF', 'Printing turns type the right way round. Read it.');
    const px = CARD.x + 40;
    const py = CARD.y + 78;
    const pw = 470;
    const ph = 380;
    ctx.save();
    ctx.translate(px + pw / 2, py + ph / 2);
    ctx.rotate(-0.012);
    ctx.translate(-pw / 2, -ph / 2);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(6, 8, pw, ph);
    ctx.fillStyle = '#f3ead2';
    ctx.fillRect(0, 0, pw, ph);
    ctx.fillStyle = '#16110c';
    ctx.textAlign = 'center';
    font(ctx, 40, 'bold', SERIF);
    ctx.fillText(p.masthead, pw / 2, 52);
    ctx.fillRect(20, 64, pw - 40, 3);
    font(ctx, 11, 'bold', SANS);
    ctx.fillText(p.dateline, pw / 2, 82);
    ctx.fillRect(20, 90, pw - 40, 1);
    font(ctx, 21, 'bold', SERIF);
    ctx.fillText(p.headline, pw / 2, 124, pw - 44);
    ctx.fillStyle = '#b22a20';
    font(ctx, 72, 'bold', TYPE);
    ctx.fillText(p.word, pw / 2, 200);
    ctx.fillStyle = '#3a2a1a';
    font(ctx, 15, 'italic', SERIF);
    ctx.fillText(`“${p.word}” — ${p.meaning}`, pw / 2, 228);
    font(ctx, 15, 'bold', SERIF);
    ctx.fillText(p.footnote, pw / 2, 256);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(30,24,20,0.55)';
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 3; c++) ctx.fillRect(24 + c * 148, 280 + r * 14, r === 5 ? 80 : 134, 5);
    }
    ctx.restore();
    // the mirror, if you hold it to the proof
    const rx = CARD.x + 540;
    ctx.fillStyle = INK;
    font(ctx, 18, 'bold', SERIF);
    ctx.fillText('DOOR WORD, AS PRINTED:', rx, CARD.y + 116);
    ctx.fillStyle = RED;
    font(ctx, 44, 'bold', TYPE);
    ctx.fillText(p.word, rx, CARD.y + 168);
    ctx.fillStyle = INK;
    font(ctx, 18, 'bold', SERIF);
    ctx.fillText('AS THE TYPE SITS:', rx, CARD.y + 224);
    if (state.flags.proofMirrored || state.tries['dial-forward']) {
      ctx.fillStyle = '#1f4a63';
      font(ctx, 44, 'bold', TYPE);
      ctx.fillText(state.puzzle.reversed, rx, CARD.y + 276);
    } else {
      ctx.fillStyle = FADED;
      font(ctx, 16, 'italic', SERIF);
      drawWrapped(ctx, hasItem(state, 'mirror') ? 'Hold the mirror to the proof (combine them) to see it the way the lead sees it.' : 'Type is cut backwards. The door is a lock of lead letters too…', rx, CARD.y + 256, 270, 20);
    }
    ctx.fillStyle = FADED;
    font(ctx, 15, 'normal', SERIF);
    drawWrapped(ctx, 'The door has a dial of five lettered rings. “The type is set backwards. So is the way out.”', rx, CARD.y + 340, 270, 20);
  },
};
