// The four endings, chosen by how you got out, and the closing card with the night's record.

import { font, fitText, roundRect, SANS, SERIF, TYPE, drawWrapped, formatClock } from './text.js';
import { drawCard, drawButton, hit } from './overlays.js';
import { timeLeft, PUZZLES } from './state.js';
import { JOURNAL_PAGES } from './journal.js';
import { drawDarmoPortrait, memoryWords } from './foreman.js';
import { PROOF } from './proof-record.js';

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
const E = { x: 14, y: 12, w: 566, h: 502 };
const AGAIN = { x: E.x + E.w - 200, y: E.y + E.h - 56, w: 176, h: 40 };

export function wrongTries(state) {
  return Object.entries(state.tries).filter(([k]) => !k.startsWith('look')).reduce((a, [, v]) => a + v, 0);
}

/** The three marks a compositor is judged by, each ticked or not. */
export function marks(state) {
  return [
    ['Out before the press ran', timeLeft(state) > 0],
    [`Within ${PROOF.fewestMoves + 6} moves (fewest is ${PROOF.fewestMoves})`, state.moves <= PROOF.fewestMoves + 6],
    ['Never asked for a hint', state.hintsUsed === 0],
    ['Never dialled the word forwards', !state.tries['dial-forward']],
  ];
}

function tile(ctx, x, y, w, value, label) {
  ctx.fillStyle = '#efe2c4';
  roundRect(ctx, x, y, w, 62, 8);
  ctx.fill();
  ctx.fillStyle = '#2a1a10';
  fitText(ctx, value, x + 12, y + 34, w - 20, 28, 'bold', SERIF);
  ctx.fillStyle = '#6a5034';
  font(ctx, 12, 'bold', SANS);
  fitText(ctx, label, x + 12, y + 53, w - 20, 12, 'bold', SANS);
}

export const endingView = {
  card: E,
  draw(ctx, state) {
    const e = ENDINGS.find((x) => x.id === state.ended) ?? ENDINGS[2];
    drawCard(ctx, 'YOU GOT OUT', `Ending ${ENDINGS.indexOf(e) + 1} of ${ENDINGS.length} · all ${PUZZLES.length} puzzles · room ${state.seed}`, E, false);
    ctx.fillStyle = '#ffcf6a';
    fitText(ctx, e.title, E.x + 24, E.y + 112, E.w - 48, 50, 'bold', SERIF);
    ctx.fillStyle = '#efe2c4';
    font(ctx, 17, 'normal', SERIF);
    drawWrapped(ctx, e.text, E.x + 24, E.y + 142, E.w - 48, 22);
    // the night in four numbers
    const tw = (E.w - 48 - 30) / 4;
    const tiles = [
      [formatClock(timeLeft(state)), 'LEFT ON THE PRESS'],
      [`${state.moves}`, `MOVES · FEWEST ${PROOF.fewestMoves}`],
      [`${wrongTries(state)}`, 'WRONG TRIES'],
      [`${state.memory.length}`, 'DARMO REMEMBERS'],
    ];
    tiles.forEach(([v, l], i) => tile(ctx, E.x + 24 + i * (tw + 10), E.y + 196, tw, v, l));
    // the marks of a compositor
    const cy = E.y + 280;
    ctx.fillStyle = '#f1d38a';
    font(ctx, 14, 'bold', SANS);
    ctx.fillText('MARKS OF A COMPOSITOR', E.x + 24, cy);
    marks(state).forEach(([label, ok], i) => {
      const y = cy + 14 + i * 26;
      ctx.fillStyle = ok ? '#4a8a3a' : '#8a2a20';
      roundRect(ctx, E.x + 24, y, 20, 20, 4);
      ctx.fill();
      ctx.fillStyle = '#fff3d8';
      font(ctx, 15, 'bold', SANS);
      ctx.textAlign = 'center';
      ctx.fillText(ok ? '✓' : '✗', E.x + 34, y + 15);
      ctx.textAlign = 'left';
      ctx.fillStyle = ok ? '#efe2c4' : '#a89878';
      fitText(ctx, label, E.x + 52, y + 15, 234, 15, 'bold', SANS);
    });
    // what the foreman remembers of your night, in the order you did it
    const rx = E.x + 296;
    ctx.fillStyle = '#f1d38a';
    font(ctx, 14, 'bold', SANS);
    ctx.fillText('PAK DARMO REMEMBERS YOU…', rx, cy);
    const deeds = state.memory.filter((k) => !k.startsWith('look')).slice(-6);
    deeds.forEach((k, i) => {
      const y = cy + 24 + i * 19;
      ctx.fillStyle = '#c94a32';
      ctx.beginPath();
      ctx.arc(rx + 6, y - 5, 4, 0, Math.PI * 2);
      ctx.fill();
      if (i < deeds.length - 1) ctx.fillRect(rx + 5, y - 1, 2, 15);
      ctx.fillStyle = '#efe2c4';
      font(ctx, 14, 'italic', SERIF);
      fitText(ctx, memoryWords(k), rx + 18, y, 240, 14, 'italic', SERIF);
    });
    // the twist
    drawDarmoPortrait(ctx, E.x + 24, E.y + E.h - 80, 52, 62, false);
    ctx.fillStyle = '#9ab0c8';
    font(ctx, 13, 'normal', SERIF);
    drawWrapped(ctx, 'Outside, a brass plate under the tube: SEALED 1959, IN MEMORY OF DARMO, FOREMAN. The tube has no other end.', E.x + 86, E.y + E.h - 62, 270, 16);
    drawButton(ctx, 'NEW NIGHT (R)', AGAIN.x, AGAIN.y, AGAIN.w, AGAIN.h, { size: 17, fill: '#5a2c1a' });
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
