// Screenshot staging (?shot=cover|keypad|proof|end): the game plays itself to a moment through its
// own hotspot and lock code, then freezes, so every screenshot is a real render of real game state.

import { HOTSPOTS } from './hotspots.js';
import { combine } from './inventory.js';
import { openOverlay } from './overlays.js';
import { solve, say, DEADLINE_SECONDS } from './state.js';
import { remember, speak, DARMO_REACTIONS, tubeAdvice } from './foreman.js';
import { addJournalPage } from './journal.js';
import { chooseEnding } from './endings.js';

const act = (state, id, item = null) => {
  state.touched[id] = true;
  state.moves += 1;
  HOTSPOTS.find((h) => h.id === id).act(state, item);
};

function toMirror(state) {
  act(state, 'cases');
  act(state, 'tin');
  act(state, 'knife');
  act(state, 'tin', 'knife');
  act(state, 'padlock', 'key_inky');
  act(state, 'apron');
  combine(state, 'key_inky', 'rag');
  act(state, 'padlock', 'key');
  act(state, 'journal');
  state.overlay = null;
  act(state, 'basket');
  act(state, 'clock');
  act(state, 'stick');
  state.overlay = null;
  state.hand = state.inv.indexOf('mirror');
}

function toProof(state) {
  toMirror(state);
  state.flags.safeOpen = true;
  state.anim.safe = state.animTargets.safe = 1;
  solve(state, 'safe');
  remember(state, 'open:safe');
  act(state, 'safe');
  act(state, 'tin', 'roller');
  act(state, 'forme', 'sort');
  act(state, 'forme', 'roller_inked');
  act(state, 'forme', 'paper');
  act(state, 'lever');
  state.anim.lever = state.animTargets.lever = 0;
  state.overlay = null;
}

export const SHOTS = {
  cover(state) {
    toMirror(state);
    state.elapsed = DEADLINE_SECONDS - 526;
    state.lastProgress = state.elapsed - 8;
    speak(state, DARMO_REACTIONS['read:mirror']);
    say(state, 'In the glass the backwards line turns round: SAFE, then four numbers spelled out. The paper safe has a keypad.');
  },
  keypad(state) {
    toMirror(state);
    state.elapsed = DEADLINE_SECONDS - 498;
    openOverlay(state, 'keypad');
    state.overlay.entry = state.puzzle.code.slice(0, 2).join('');
  },
  proof(state) {
    toProof(state);
    state.elapsed = DEADLINE_SECONDS - 191;
    state.tries.hint = 0;
    openOverlay(state, 'dial');
    state.dial = [...state.puzzle.word];
    state.tries['dial-forward'] = 1;
    remember(state, 'fail:dial-forward');
    state.overlay.result = 'forward';
    state.overlay.sel = 0;
    say(state, `${state.puzzle.word} — the rings catch, almost… and slip back. Right letters. Wrong direction.`);
  },
  end(state) {
    toProof(state);
    addJournalPage(state, 3);
    addJournalPage(state, 4);
    state.hintsUsed = 1;
    state.penalty = 30;
    state.elapsed = DEADLINE_SECONDS - 30 - 154;
    state.dial = [...state.puzzle.reversed];
    state.flags.doorOpen = true;
    state.anim.door = state.animTargets.door = 1;
    solve(state, 'door');
    remember(state, 'open:door');
    speak(state, tubeAdvice(state));
    state.ended = chooseEnding(state).id;
    openOverlay(state, 'ending');
  },
};

export function stageShot(state, name) {
  const stage = SHOTS[name];
  if (!stage) return false;
  stage(state);
  state.fx = [];
  state.anim.thump = 0;
  state.frozen = true;
  state.stamp = 3.2;
  return true;
}
