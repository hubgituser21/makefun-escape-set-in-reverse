// The four endings, chosen by how you got out, and the closing card with the night's record.

import { font, fitText, roundRect, SANS, SERIF, TYPE, drawWrapped, formatClock } from './text.js';
import { drawCard, drawButton, hit } from './overlays.js';
import { timeLeft, PUZZLES } from './state.js';
import { JOURNAL_PAGES } from './journal.js';
import { drawDarmoPortrait } from './foreman.js';

export const ENDINGS = [
  {
    id: 'clean-proof',
    title: 'CLEAN PROOF',
    test: (s) => timeLeft(s) > 0 && s.hintsUsed === 0,
    text: 'You walk out before the press runs, without a single hint, the proof dry in your hand. Pak Darmo would have hired you on the spot.',
  },
  {
    id: 'last-edition',
    title: 'THE LAST EDITION',
    test: (s) => timeLeft(s) > 0 && s.journal.length === JOURNAL_PAGES.length,
    text: 'You carry the last front page of Suara Sinar out into the dawn, and the whole of the foreman’s journal in your head. Somebody read it.',
  },
  {
    id: 'on-deadline',
    title: 'ON DEADLINE',
    test: (s) => timeLeft(s) > 0,
    text: 'You are through the door before midnight strikes. Behind you the press wakes and begins its run, empty-handed.',
  },
  {
    id: 'late-edition',
    title: 'LATE EDITION',
    test: () => true,
    text: 'The press ran without you at midnight, thumping in the dark. You got out in the end — late, inky, and alive.',
  },
];

export function chooseEnding(state) {
  return ENDINGS.find((e) => e.test(state));
}

/** The ending card sits to the left, so the open door and the dawn behind it stay in view. */
const E = { x: 20, y: 18, w: 650, h: 490 };
const AGAIN = { x: E.x + E.w - 290, y: E.y + E.h - 62, w: 266, h: 44 };

export const endingView = {
  draw(ctx, state) {
    const e = ENDINGS.find((x) => x.id === state.ended) ?? ENDINGS[2];
    drawCard(ctx, 'YOU GOT OUT', `Ending ${ENDINGS.indexOf(e) + 1} of ${ENDINGS.length} · all ${PUZZLES.length} puzzles, all 3 locks`, E, false);
    ctx.fillStyle = '#ffcf6a';
    fitText(ctx, e.title, E.x + 24, E.y + 122, E.w - 48, 54, 'bold', SERIF);
    ctx.fillStyle = '#efe2c4';
    font(ctx, 18, 'normal', SERIF);
    drawWrapped(ctx, e.text, E.x + 24, E.y + 156, E.w - 48, 24);
    // the night's record
    const rows = [
      ['Time left on the press', formatClock(timeLeft(state))],
      ['Puzzles solved', `${state.solved.length} of ${PUZZLES.length}`],
      ['Hints taken', String(state.hintsUsed)],
      ['Journal pages', `${state.journal.length} of ${JOURNAL_PAGES.length}`],
      ['Wrong tries', String(Object.entries(state.tries).filter(([k]) => !k.startsWith('look')).reduce((a, [, v]) => a + v, 0))],
      ['Pak Darmo remembers', `${state.memory.length} things`],
    ];
    ctx.fillStyle = '#2a2018';
    roundRect(ctx, E.x + 24, E.y + 222, 350, 188, 10);
    ctx.fill();
    rows.forEach(([k, v], i) => {
      ctx.fillStyle = '#b9a580';
      font(ctx, 15, 'bold', SANS);
      ctx.fillText(k.toUpperCase(), E.x + 38, E.y + 252 + i * 28);
      ctx.fillStyle = '#fff3d8';
      font(ctx, 17, 'bold', TYPE);
      ctx.textAlign = 'right';
      ctx.fillText(v, E.x + 360, E.y + 252 + i * 28);
      ctx.textAlign = 'left';
    });
    // the foreman's last word, and the twist
    drawDarmoPortrait(ctx, E.x + 396, E.y + 222, 86, 98, false);
    ctx.fillStyle = '#efe2c4';
    font(ctx, 15, 'italic', SERIF);
    drawWrapped(ctx, '“Go on, nak. Somebody should read it.”', E.x + 492, E.y + 246, 140, 20);
    ctx.fillStyle = '#9ab0c8';
    font(ctx, 13, 'normal', SERIF);
    drawWrapped(ctx, 'A brass plate under the tube outside reads: SEALED 1959, IN MEMORY OF DARMO, FOREMAN. The tube has no other end.', E.x + 396, E.y + 342, 236, 17);
    ctx.fillStyle = '#8a7a5a';
    font(ctx, 12, 'bold', SANS);
    ctx.fillText(`Seed ${state.seed} · ${ENDINGS.length} endings · R for a new night`, E.x + 24, E.y + E.h - 34);
    drawButton(ctx, 'PLAY A NEW NIGHT  (R)', AGAIN.x, AGAIN.y, AGAIN.w, AGAIN.h, { size: 17, fill: '#5a2c1a' });
  },
  click(state, x, y) {
    if (hit(AGAIN, x, y)) state.wantsRestart = true;
  },
  key(state, key) {
    if (key === 'r' || key === 'R') {
      state.wantsRestart = true;
      return true;
    }
    return false;
  },
};
