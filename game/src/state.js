// The whole game state in one plain object, so it can be saved, restored and staged for screenshots.

import { makePuzzle } from './seed.js';
import { addStamp } from './feedback-fx.js';

export const DEADLINE_SECONDS = 15 * 60;
export const HINT_COST_SECONDS = 30;

/** The nine puzzles of the room, in the order the chain asks for them. */
export const PUZZLES = [
  { id: 'tin', name: 'Pry the ink tin open' },
  { id: 'key', name: 'Wipe the key clean' },
  { id: 'drawer', name: 'Unlock the type-case drawer' },
  { id: 'mirror', name: 'Read the backwards line' },
  { id: 'safe', name: 'Open the paper safe' },
  { id: 'ink', name: 'Ink the roller' },
  { id: 'sort', name: 'Set the missing sort' },
  { id: 'proof', name: 'Pull a proof' },
  { id: 'door', name: 'Set the door dial in reverse' },
];

export const LOCKS = [
  { id: 'drawer', name: 'TYPE-CASE DRAWER', kind: 'padlock' },
  { id: 'safe', name: 'PAPER SAFE', kind: 'keypad' },
  { id: 'door', name: 'PRESS-ROOM DOOR', kind: 'letter dial' },
];

export function createState(seed) {
  return {
    seed,
    puzzle: makePuzzle(seed),
    elapsed: 0,
    penalty: 0,
    frozen: false,
    flags: {},
    taken: {},
    inv: [],
    hand: -1,
    ink: 3,
    journal: [],
    solved: [],
    memory: [],
    tries: {},
    hintsUsed: 0,
    moves: 0,
    hintTier: {},
    lastProgress: 0,
    darmo: { line: 'Psst. Down the speaking tube, nak. It is Darmo, the foreman. The door locked itself at ten to midnight — the press runs at twelve, with you in here.', at: 0 },
    caption: { text: 'The composing room, Percetakan Sinar Timbal. Click anything that catches your eye.', at: 0 },
    overlay: null,
    ended: null,
    showLabels: true,
    hover: null,
    anim: { lever: 0, drawer: 0, safe: 0, door: 0, shake: 0, flash: 0, rounce: 0, rounceTarget: 0 },
    animTargets: { lever: 0, drawer: 0, safe: 0, door: 0 },
    touched: {},
    fx: [],
    lastClick: null,
    dial: ['A', 'A', 'A', 'A', 'A'],
    pressWarned: false,
    stamp: 0,
  };
}

export function timeLeft(state) {
  return DEADLINE_SECONDS - state.elapsed - state.penalty;
}

export function isSolved(state, id) {
  return state.solved.includes(id);
}

export function locksOpen(state) {
  return LOCKS.filter((l) => isSolved(state, l.id)).length;
}

/** Marks a puzzle solved (once) and resets the stall clock that gates hints. */
export function solve(state, id) {
  if (!isSolved(state, id)) {
    state.solved.push(id);
    addStamp(state, `SOLVED ${state.solved.length} OF ${PUZZLES.length}`);
  }
  state.lastProgress = state.elapsed;
}

export function countTry(state, key) {
  state.tries[key] = (state.tries[key] ?? 0) + 1;
  return state.tries[key];
}

export function say(state, text) {
  state.caption = { text, at: state.elapsed };
}
