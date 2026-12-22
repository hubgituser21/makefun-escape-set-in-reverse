// The numbers in the content bar, counted from the game's own tables rather than typed in.

import { HOTSPOTS } from './hotspots.js';
import { ITEMS } from './inventory.js';
import { PUZZLES, LOCKS } from './state.js';
import { ENDINGS } from './endings.js';
import { SEED_VARIATIONS } from './seed.js';
import { DARMO_LINE_COUNT } from './foreman.js';
import { HINT_LINE_COUNT } from './hints.js';
import { JOURNAL_PAGES } from './journal.js';
import { SOUND_COUNT } from './audio.js';
import { PROOF } from './proof-record.js';

export function contentStats() {
  return [
    [HOTSPOTS.length, 'hotspots'],
    [PUZZLES.length, 'puzzles'],
    [Object.keys(ITEMS).length, 'items'],
    [LOCKS.length, 'locks'],
    [ENDINGS.length, 'endings'],
    [DARMO_LINE_COUNT, 'foreman lines'],
    [HINT_LINE_COUNT, 'tiered hints'],
    [JOURNAL_PAGES.length, 'journal pages'],
    [SOUND_COUNT, 'synth sounds'],
    [SEED_VARIATIONS.toLocaleString('en-US'), `rooms, all ${PROOF.escaped === SEED_VARIATIONS ? 'proven to open' : 'unproven'}`],
  ];
}
