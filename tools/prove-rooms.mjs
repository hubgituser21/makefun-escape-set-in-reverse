// Proves that every seeded room has a way out, using the game's own modules (no copy of the rules).
//
//   node tools/prove-rooms.mjs          search the fewest moves, then play all 140,000 rooms
//
// 1. A breadth-first search over the real game state finds the fewest moves out of the room.
//    A move is what the game counts: using a hotspot (empty-handed or with an item), combining two
//    items, or trying a code on the keypad or a word on the door dial.
// 2. Every code (10,000) x every door word (14) is then played along that route, reading the answers
//    only from what the room shows: the backwards line on the wall and the printed proof.
//    Each room must open, in exactly the fewest moves, and both traps must hold: the forward word
//    and a wrong code leave their locks shut.
// 3. The result is written to game/src/proof-record.js, which the game shows on its content bar.

import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

globalThis.window = {}; // no AudioContext here: the game's sounds stay silent
const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (f) => import(pathToFileURL(join(repo, 'game', 'src', f)).href);

const { createState } = await load('state.js');
const { HOTSPOTS, visibleHotspots, activateHotspot } = await load('hotspots.js');
const { combine } = await load('inventory.js');
const { keypadView } = await load('locks-keypad.js');
const { dialView } = await load('locks-letter-dial.js');
const { stickLine, proofHeadline } = await load('clues.js');
const { puzzleFrom, DOOR_WORDS, DIGIT_WORDS, CODE_LENGTH, SEED_VARIATIONS } = await load('seed.js');

/** What a player reads: the wall line turned round in the mirror, digit words to digits. */
function readCode(state) {
  return stickLine(state).split(' ').slice(1).map((w) => DIGIT_WORDS.indexOf(w)).join('');
}
/** What a player dials: the proof's word, set backwards like every line of type. */
function readDoorWord(state) {
  return [...proofHeadline(state).word].reverse().join('');
}

function typeCode(state, code) {
  for (const d of code) keypadView.key(state, d);
  keypadView.key(state, 'Enter');
}
function dialWord(state, word) {
  state.dial = [...word];
  dialView.key(state, 'Enter');
}

const clone = (s) => structuredClone({ ...s, overlay: null, fx: [] });
const key = (s) => JSON.stringify([s.flags, s.taken, [...s.inv].sort(), s.ink, [...s.solved].sort()]);

/** Every move the room allows from a state, each as [label, apply(state)]. */
function movesFrom(state) {
  const out = [];
  for (const h of visibleHotspots(state)) {
    for (const held of [-1, ...state.inv.keys()]) {
      out.push([`${h.id}${held >= 0 ? ` with ${state.inv[held]}` : ''}`, (s) => {
        s.hand = held;
        activateHotspot(s, HOTSPOTS.find((x) => x.id === h.id));
      }]);
    }
  }
  for (let i = 0; i < state.inv.length; i++) {
    for (let j = i + 1; j < state.inv.length; j++) {
      out.push([`combine ${state.inv[i]}+${state.inv[j]}`, (s) => {
        s.hand = i;
        combine(s, s.inv[i], s.inv[j]);
      }]);
    }
  }
  if (state.overlay?.kind === 'keypad' && state.flags.mirrorRead) out.push(['type the mirrored code', (s) => typeCode(s, readCode(s))]);
  if (state.overlay?.kind === 'dial' && state.flags.proofPulled) out.push(['dial the proof backwards', (s) => dialWord(s, readDoorWord(s))]);
  return out;
}

function fewestMoves(seed) {
  const start = createState(seed);
  const seen = new Set([key(start) + '|']);
  let frontier = [{ state: start, path: [] }];
  while (frontier.length) {
    const next = [];
    for (const { state, path } of frontier) {
      for (const [label, apply] of movesFrom(state)) {
        const s = clone(state);
        s.overlay = state.overlay ? { ...state.overlay } : null;
        const before = s.moves;
        apply(s);
        if (s.moves === before) continue; // not a move
        if (s.wantsExit) return [...path, label];
        const k = key(s) + '|' + (s.overlay?.kind ?? '');
        if (seen.has(k)) continue;
        seen.add(k);
        if (s.overlay && !['keypad', 'dial'].includes(s.overlay.kind)) s.overlay = null; // reading is free
        next.push({ state: s, path: [...path, label] });
      }
    }
    frontier = next;
  }
  return null;
}

/** Plays one room along the route, choosing each move by its label. */
function playRoute(state, route) {
  for (const label of route) {
    const move = movesFrom(state).find(([l]) => l === label);
    if (!move) return false;
    move[1](state);
    if (state.overlay && !['keypad', 'dial'].includes(state.overlay.kind)) state.overlay = null;
  }
  return state.wantsExit === true;
}

const route = fewestMoves(1958);
if (!route) throw new Error('no way out of seed 1958');
console.log(`fewest moves: ${route.length}\n  ${route.join('\n  ')}`);

let rooms = 0;
let escaped = 0;
const failures = [];
const t0 = Date.now();
for (let n = 0; n < 10 ** CODE_LENGTH; n++) {
  const code = String(n).padStart(CODE_LENGTH, '0').split('').map(Number);
  for (let w = 0; w < DOOR_WORDS.length; w++) {
    rooms++;
    const state = createState(1958);
    state.puzzle = puzzleFrom(code, w);
    const out = playRoute(state, route);
    const exact = state.moves === route.length;
    // the traps: a wrong code and the forward word must both fail
    const trap = createState(1958);
    trap.puzzle = state.puzzle;
    trap.overlay = { kind: 'keypad' };
    typeCode(trap, String((n + 1) % 10 ** CODE_LENGTH).padStart(CODE_LENGTH, '0'));
    trap.overlay = { kind: 'dial' };
    dialWord(trap, trap.puzzle.word);
    const trapsHold = !trap.flags.safeOpen && !trap.flags.doorOpen && trap.puzzle.word !== trap.puzzle.reversed;
    if (out && exact && trapsHold) escaped++;
    else if (failures.length < 5) failures.push({ code: code.join(''), word: state.puzzle.word, out, moves: state.moves, trapsHold });
  }
}
console.log(`${escaped} of ${rooms} rooms escaped in exactly ${route.length} moves, traps holding (${Date.now() - t0} ms)`);
if (rooms !== SEED_VARIATIONS) throw new Error(`walked ${rooms} rooms, the game claims ${SEED_VARIATIONS}`);
if (failures.length) {
  console.log('FAILURES', failures);
  process.exitCode = 1;
} else {
  writeFileSync(join(repo, 'game', 'src', 'proof-record.js'),
    '// Written by tools/prove-rooms.mjs: it plays every one of the seeded rooms with the game\'s own code.\n' +
    `export const PROOF = { rooms: ${rooms}, escaped: ${escaped}, fewestMoves: ${route.length} };\n`);
  console.log('wrote game/src/proof-record.js');
}
setTimeout(() => process.exit(), 50);
