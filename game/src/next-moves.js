// The "next move" box: up to two actions open to you right now, each with its consequence.
// Clicking one (or pressing A / B) does it.

import { hasItem } from './inventory.js';
import { hintReady, secondsUntilHint, takeHint } from './hints.js';
import { HOTSPOTS } from './hotspots.js';
import { openOverlay } from './overlays.js';

const spot = (id) => HOTSPOTS.find((h) => h.id === id);

/** Candidate moves, most pressing first. Each: label, consequence, when(state), run(state). */
export const MOVES = [
  {
    label: 'PLAY A NEW NIGHT',
    effect: () => 'new code, new word',
    when: (s) => Boolean(s.ended),
    run: (s) => { s.wantsRestart = true; },
  },
  {
    label: 'PULL THE PROOF',
    effect: (s) => `uses the last ink (${s.ink} left)`,
    when: (s) => s.flags.sortSet && s.flags.formeInked && s.flags.paperLoaded && !s.flags.proofPulled,
    run: (s) => spot('lever').act(s, null),
  },
  {
    label: 'SET THE DOOR DIAL',
    effect: () => 'a wrong word costs a try',
    when: (s) => s.flags.proofPulled && !s.flags.doorOpen,
    run: (s) => openOverlay(s, 'dial'),
  },
  {
    label: 'GO THROUGH THE DOOR',
    effect: () => 'ends the night',
    when: (s) => s.flags.doorOpen && !s.ended,
    run: (s) => { s.wantsExit = true; },
  },
  {
    label: 'READ THE MIRROR',
    effect: () => 'turns the wall line round',
    when: (s) => hasItem(s, 'mirror') && !s.flags.mirrorRead,
    run: (s) => spot('stick').act(s, 'mirror'),
  },
  {
    label: 'TRY THE SAFE',
    effect: () => 'a wrong code flares the lamp',
    when: (s) => s.flags.mirrorRead && !s.flags.safeOpen,
    run: (s) => openOverlay(s, 'keypad'),
  },
  {
    label: 'INSPECT THE FORME',
    effect: () => 'shows what the press needs',
    when: (s) => s.flags.safeOpen && !s.flags.proofPulled,
    run: (s) => openOverlay(s, 'press'),
  },
  {
    label: 'ASK PAK DARMO',
    effect: () => 'free · he remembers',
    when: () => true,
    run: (s) => spot('tube').act(s, null),
  },
  {
    label: 'TAKE A HINT',
    effect: (s) => (hintReady(s) ? 'costs 0:30 of deadline' : `locked ${secondsUntilHint(s)}s · only when stuck`),
    when: () => true,
    run: (s) => takeHint(s),
  },
];

export function availableMoves(state) {
  const ask = MOVES.find((m) => m.label === 'ASK PAK DARMO');
  const hint = MOVES.find((m) => m.label === 'TAKE A HINT');
  const primary = MOVES.find((m) => m !== ask && m !== hint && m.when(state)) ?? ask;
  const secondary = hintReady(state) || primary === ask ? hint : ask;
  return [primary, secondary];
}
