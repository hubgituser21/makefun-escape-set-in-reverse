// The printer's drawer: newsprint, black ink, one red. Every panel, card and label uses only these,
// so the page reads as one sheet. The room's own ink changes with the night; see `moodOf`.

import { locksOpen, timeLeft } from './state.js';

export const PAPER = '#d9c79c';
export const PAPER_LIGHT = '#ebdcb4';
export const PAPER_DARK = '#bfab7c';
export const INK = '#191510';
export const FADED = '#5f5036';
export const RED = '#b3241a';
export const GREEN = '#2d5c38';

/**
 * Ink sets for the room picture: [deep, mid, light] for what the lamp does not reach (cool) and
 * for what it does (warm). Colours are 0..1 RGB. `gain` is the tone everywhere, and what the lamp adds.
 */
export const MOODS = {
  night: {
    cool: [[0.018, 0.062, 0.088], [0.075, 0.27, 0.31], [0.50, 0.70, 0.64]],
    warm: [[0.085, 0.040, 0.030], [0.56, 0.29, 0.095], [1.0, 0.83, 0.47]],
    gain: [0.92, 0.52],
  },
  safe: {
    cool: [[0.018, 0.070, 0.045], [0.10, 0.31, 0.19], [0.62, 0.78, 0.50]],
    warm: [[0.070, 0.050, 0.020], [0.46, 0.34, 0.09], [0.98, 0.89, 0.50]],
    gain: [1.02, 0.42],
  },
  late: {
    cool: [[0.095, 0.012, 0.022], [0.40, 0.070, 0.062], [0.92, 0.47, 0.33]],
    warm: [[0.100, 0.018, 0.018], [0.62, 0.17, 0.070], [1.0, 0.79, 0.45]],
    gain: [0.98, 0.50],
  },
  dawn: {
    cool: [[0.075, 0.045, 0.120], [0.38, 0.23, 0.34], [1.0, 0.80, 0.55]],
    warm: [[0.120, 0.050, 0.060], [0.80, 0.42, 0.14], [1.0, 0.91, 0.62]],
    gain: [0.74, 0.40],
  },
};

/** Which ink the room is printed in: teal at night, safe green at the safe, red as the press nears, gold at dawn. */
export function moodOf(state) {
  if (state.flags.doorOpen) return 'dawn';
  if (state.overlay?.kind === 'keypad') return 'safe';
  if (locksOpen(state) >= 2 || timeLeft(state) < 120) return 'late';
  return 'night';
}
