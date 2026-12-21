// The words the room hides: the backwards line on the composing stick, and the headline on the forme.

import { DIGIT_WORDS } from './seed.js';

/** The line of lead type in the wall-mounted composing stick (the reader sees it mirrored). */
export function stickLine(state) {
  return `SAFE ${state.puzzle.code.map((d) => DIGIT_WORDS[d]).join(' ')}`;
}

export function codeString(state) {
  return state.puzzle.code.join(' ');
}

/** The last front page of Suara Sinar, as the proof prints it. */
export function proofHeadline(state) {
  return {
    masthead: 'SUARA SINAR',
    dateline: 'SEMARANG · TUESDAY 23 DECEMBER 1958 · LAST EDITION',
    headline: 'THE PRESS ROOM DOOR KNOWS ONE WORD',
    word: state.puzzle.word,
    meaning: state.puzzle.meaning,
    footnote: '— and the door, like every line of type, is set backwards.',
  };
}

/** The headline with the missing sort shown as a gap, as the forme sits on the press bed. */
export function formeWord(state) {
  return state.flags.sortSet ? state.puzzle.word : `_${state.puzzle.word.slice(1)}`;
}
