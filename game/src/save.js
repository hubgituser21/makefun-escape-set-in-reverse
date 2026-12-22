// Autosave to localStorage, so a reload puts you back in the same night with the same seed.

import { createState } from './state.js';

const KEY = 'set-in-reverse/v1';
const KEEP = ['seed', 'elapsed', 'penalty', 'flags', 'taken', 'inv', 'hand', 'ink', 'journal', 'solved', 'memory', 'tries', 'hintsUsed', 'moves', 'hintTier', 'lastProgress', 'darmo', 'caption', 'touched', 'dial', 'showLabels', 'pressWarned', 'ended'];

export function saveGame(state) {
  try {
    const data = {};
    for (const k of KEEP) data[k] = state[k];
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // storage may be unavailable (private mode, sandboxed host): the game simply does not persist
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (typeof data.seed !== 'number' || data.ended) return null;
    const state = createState(data.seed);
    state.fx = [];
    for (const k of KEEP) if (k in data) state[k] = data[k];
    // put opened things back where they were
    state.anim.drawer = state.animTargets.drawer = state.flags.drawerOpen ? 1 : 0;
    state.anim.safe = state.animTargets.safe = state.flags.safeOpen ? 1 : 0;
    state.anim.door = state.animTargets.door = state.flags.doorOpen ? 1 : 0;
    return state;
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nothing to clear
  }
}
