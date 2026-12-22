// The inventory: six numbered slots, one item "in hand", and the item + item recipes.

import { SLOT_COUNT } from './layout.js';
import { say, solve } from './state.js';
import { remember } from './foreman.js';
import { sfx } from './audio.js';
import { addFly } from './feedback-fx.js';

export const ITEMS = {
  knife: { name: 'Palette knife', look: 'A thin steel palette knife, its blade stiff with old ink.' },
  key_inky: { name: 'Inky brass key', look: 'A small brass key, drowned in black ink. It would slip in any lock.' },
  rag: { name: 'Oily rag', look: 'A rag from the apron pocket, smelling of turpentine.' },
  key: { name: 'Brass key', look: 'A small brass key, wiped clean. Stamped S.T. — Sinar Timbal.' },
  mirror: { name: "Printer's mirror", look: 'A hand mirror the compositors used to proof-read type before it was printed.' },
  sort: { name: 'Lead sort', look: 'A single piece of lead type, its letter cut backwards on the face.' },
  paper: { name: 'Proof paper', look: 'A clean sheet of soft proofing paper, damp at the edges.' },
  roller: { name: 'Dry roller', look: 'A composition roller. Dry. It wants ink.' },
  roller_inked: { name: 'Inked roller', look: 'The roller, evenly black and tacky. Ready to ink a forme.' },
  proof: { name: 'Proof sheet', look: 'The proof of tomorrow’s front page — the type, finally the right way round.' },
};

export function hasItem(state, id) {
  return state.inv.includes(id);
}

export function heldItem(state) {
  return state.hand >= 0 ? state.inv[state.hand] ?? null : null;
}

export function addItem(state, id) {
  if (state.inv.includes(id) || state.inv.length >= SLOT_COUNT) return false;
  state.inv.push(id);
  state.hand = state.inv.length - 1;
  addFly(state, id, state.hand);
  sfx('pickup');
  return true;
}

export function removeItem(state, id) {
  const i = state.inv.indexOf(id);
  if (i < 0) return;
  state.inv.splice(i, 1);
  state.hand = -1;
}

export function replaceItem(state, from, to) {
  const i = state.inv.indexOf(from);
  if (i < 0) return addItem(state, to);
  state.inv[i] = to;
  state.hand = i;
  return true;
}

export function selectSlot(state, i) {
  if (i >= state.inv.length) return;
  state.hand = state.hand === i ? -1 : i;
  sfx('tick');
  const item = heldItem(state);
  if (item) say(state, `IN HAND: ${itemName(state, item)}. ${ITEMS[item].look}`);
}

export function itemName(state, id) {
  if (id === 'sort') return `Lead sort “${state.puzzle.sortLetter}”`;
  return ITEMS[id].name;
}

/** item + item recipes. Returns true when the pair meant something. */
export function combine(state, a, b) {
  const pair = (x, y) => (a === x && b === y) || (a === y && b === x);
  state.moves += 1;
  if (pair('key_inky', 'rag')) {
    replaceItem(state, 'key_inky', 'key');
    state.hand = state.inv.indexOf('key');
    solve(state, 'key');
    remember(state, 'combine:key+rag');
    sfx('wipe');
    say(state, 'You rub the key until the brass shows. Stamped S.T. — it will turn now.');
    return true;
  }
  if (pair('mirror', 'proof')) {
    remember(state, 'combine:mirror+proof');
    state.flags.proofMirrored = true;
    sfx('glint');
    say(state, `MIRROR + PROOF: the proof reads right; in the glass it runs backwards again: ${state.puzzle.reversed}. Type is always set the other way round.`);
    return true;
  }
  if (pair('mirror', 'sort')) {
    remember(state, 'combine:mirror+sort');
    sfx('glint');
    say(state, `In the mirror the backwards face of the sort turns into a plain “${state.puzzle.sortLetter}”. It is the letter missing from the headline.`);
    return true;
  }
  if (pair('knife', 'key_inky')) {
    say(state, 'Scraping with the knife only smears the ink around. Something soft would wipe it.');
    remember(state, 'fail:knife+key');
    return true;
  }
  sfx('nope');
  say(state, `${itemName(state, a)} and ${itemName(state, b)} have nothing to do with each other.`);
  return false;
}
