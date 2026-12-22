// Pak Darmo's journal: four pages scattered through the room (bench, waste basket, safe, drawer).
// Reading all four changes the ending.

import { CARD } from './layout.js';
import { font, roundRect, SANS, SERIF, drawWrapped } from './text.js';
import { FADED } from './inks.js';
import { drawCard, drawButton, hit } from './overlays.js';
import { sfx } from './audio.js';

export const JOURNAL_PAGES = [
  {
    n: 1,
    where: 'on the workbench',
    date: '20 December 1958',
    text: 'The owner has sold the press to a scrap man from Surabaya. Tuesday is the last edition of Suara Sinar. Forty years I have set type in this room. I will set this one myself, every line.',
  },
  {
    n: 2,
    where: 'in the waste basket',
    date: '21 December 1958',
    text: 'The new boy laughs at the backwards letters. I told him: type is always backwards, nak. The world only reads the right way round because somebody set it the wrong way first.',
  },
  {
    n: 3,
    where: 'in the paper safe',
    date: '22 December 1958',
    text: 'I have locked the drawer, the safe and the door, each with the next one’s key, as the old foremen did. Whoever prints the last proof will know the word. Nobody else leaves with it.',
  },
  {
    n: 4,
    where: 'in the HEAD drawer',
    date: '23 December 1958 — late',
    text: 'My chest is tight tonight. If I am not at the tube when the press runs, the forme is ready. Set the sort, ink it, pull it. Then take the paper out into the morning. Somebody should read it.',
  },
];

export function addJournalPage(state, n) {
  if (state.journal.includes(n)) return false;
  state.journal.push(n);
  state.journal.sort();
  sfx('page');
  return true;
}

const PREV = { x: CARD.x + 24, y: CARD.y + CARD.h - 60, w: 120, h: 40 };
const NEXT = { x: CARD.x + CARD.w - 144, y: CARD.y + CARD.h - 60, w: 120, h: 40 };

function drawPage(ctx, page, found, x, y, w, h) {
  ctx.fillStyle = found ? '#fff6dc' : '#c9b688';
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  if (!found) {
    ctx.fillStyle = FADED;
    font(ctx, 18, 'italic', SERIF);
    ctx.fillText(`Page ${page.n} — torn out.`, x + 24, y + 48);
    font(ctx, 15, 'normal', SERIF);
    drawWrapped(ctx, 'It must be somewhere in the room.', x + 24, y + 76, w - 48, 20);
    return;
  }
  ctx.strokeStyle = 'rgba(120,90,60,0.25)';
  for (let ly = y + 70; ly < y + h - 10; ly += 26) {
    ctx.beginPath();
    ctx.moveTo(x + 14, ly);
    ctx.lineTo(x + w - 14, ly);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a2a1a';
  font(ctx, 15, 'bold', SANS);
  ctx.fillText(`${page.n} · ${page.date}`, x + 20, y + 34);
  ctx.fillStyle = '#2a1c12';
  font(ctx, 18, 'italic', SERIF);
  drawWrapped(ctx, page.text, x + 20, y + 66, w - 40, 26);
}

export const journalView = {
  open(state) {
    state.overlay.spread = 0;
  },
  draw(ctx, state) {
    const o = state.overlay;
    drawCard(ctx, 'PAK DARMO’S JOURNAL', `${state.journal.length} of ${JOURNAL_PAGES.length} pages found · press J any time to read it`);
    const a = JOURNAL_PAGES[o.spread * 2];
    const b = JOURNAL_PAGES[o.spread * 2 + 1];
    drawPage(ctx, a, state.journal.includes(a.n), CARD.x + 24, CARD.y + 80, 384, 320);
    drawPage(ctx, b, state.journal.includes(b.n), CARD.x + 428, CARD.y + 80, 384, 320);
    if (o.spread > 0) drawButton(ctx, '◀ PAGES 1–2', PREV.x, PREV.y, PREV.w, PREV.h, { size: 13 });
    if (o.spread < 1) drawButton(ctx, 'PAGES 3–4 ▶', NEXT.x, NEXT.y, NEXT.w, NEXT.h, { size: 13 });
  },
  click(state, x, y) {
    if (hit(PREV, x, y) && state.overlay.spread > 0) state.overlay.spread--;
    if (hit(NEXT, x, y) && state.overlay.spread < 1) state.overlay.spread++;
    sfx('page');
  },
  key(state, key) {
    if (key === 'ArrowLeft') state.overlay.spread = 0;
    else if (key === 'ArrowRight') state.overlay.spread = 1;
    else return false;
    sfx('page');
    return true;
  },
};
