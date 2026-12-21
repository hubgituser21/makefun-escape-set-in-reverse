// Tiered hints that only unlock once the room has stalled: 45 seconds without progress, or three
// wrong tries. Each one costs 0:30 off the press deadline, and each step goes one tier deeper.

import { HINT_COST_SECONDS, say } from './state.js';
import { speak, remember } from './foreman.js';
import { sfx } from './audio.js';

export const STALL_SECONDS = 45;

/** Three tiers per objective, from a nudge to the plain answer. */
export const HINTS = [
  { id: 'tin', tiers: ['Something on the workbench is sealed shut.', 'The ink tin needs prying. A thin blade would do.', 'Take the palette knife, hold it, and click the ink tin.'] },
  { id: 'key', tiers: ['The key from the tin is no use as it is.', 'An inky key slips. Find something to wipe it with.', 'Search the apron for a rag, then combine the rag with the inky key.'] },
  { id: 'drawer', tiers: ['One drawer of the type cabinet is not like the others.', 'The HEAD drawer is padlocked; you have a clean key.', 'Hold the brass key and click the padlock on the HEAD drawer.'] },
  { id: 'mirror', tiers: ['The clue has been on the wall all along.', 'The composing stick is set backwards. Read it the other way round.', 'With the printer’s mirror in your inventory, click the composing stick.'] },
  { id: 'safe', tiers: ['The wall line begins with the word SAFE.', 'The mirror spells four digits as words.', (s) => `Enter ${s.puzzle.code.join('')} on the paper safe keypad.`] },
  { id: 'ink', tiers: ['The roller from the safe is dry.', 'Ink the roller in the open tin, then roll the forme.', 'Hold the roller, click the ink tin; then hold the inked roller and click the press bed.'] },
  { id: 'sort', tiers: ['The headline on the press bed has a hole.', 'The lead sort from the drawer fits that hole.', 'Hold the lead sort and click the press bed.'] },
  { id: 'proof', tiers: ['A proof needs type, ink and paper.', 'Lay the proof paper on the press, then pull the bar.', 'Hold the proof paper, click the press bed, then click the press bar.'] },
  { id: 'door', tiers: ['The proof shows the door its word in red.', 'Type is set backwards. So is the way out.', (s) => `Set the door dial to ${s.puzzle.reversed} — the word reversed.`] },
];

export function currentObjective(state) {
  return HINTS.find((h) => !state.solved.includes(h.id)) ?? null;
}

export function stallSeconds(state) {
  return state.elapsed - state.lastProgress;
}

export function hintReady(state) {
  const obj = currentObjective(state);
  if (!obj || state.ended) return false;
  const wrong = Object.entries(state.tries).filter(([k]) => !k.startsWith('look')).reduce((a, [, v]) => a + v, 0);
  return stallSeconds(state) >= STALL_SECONDS || wrong - (state.wrongAtLastHint ?? 0) >= 3;
}

export function secondsUntilHint(state) {
  return Math.max(0, Math.ceil(STALL_SECONDS - stallSeconds(state)));
}

export function takeHint(state) {
  const obj = currentObjective(state);
  if (!obj) return false;
  if (!hintReady(state)) {
    sfx('nope');
    say(state, `No hint yet — keep looking. The foreman will help if you are stuck for ${secondsUntilHint(state)}s more.`);
    return false;
  }
  const tier = Math.min(state.hintTier[obj.id] ?? 0, obj.tiers.length - 1);
  const raw = obj.tiers[tier];
  const text = typeof raw === 'function' ? raw(state) : raw;
  state.hintTier[obj.id] = tier + 1;
  state.hintsUsed += 1;
  state.penalty += HINT_COST_SECONDS;
  state.lastProgress = state.elapsed - STALL_SECONDS + 15;
  state.wrongAtLastHint = Object.entries(state.tries).filter(([k]) => !k.startsWith('look')).reduce((a, [, v]) => a + v, 0);
  remember(state, `hint:${obj.id}:${tier}`);
  speak(state, `Hint ${tier + 1} of 3: ${text}`);
  say(state, `You take a hint. The press deadline jumps forward 0:${String(HINT_COST_SECONDS).padStart(2, '0')}.`);
  sfx('hint');
  return true;
}

export const HINT_LINE_COUNT = HINTS.reduce((a, h) => a + h.tiers.length, 0);
