// Every clickable thing in the room: where it is, the verb on its label, and what happens when you
// click it empty-handed or with an item in hand. Rects are in room-local coordinates.

import { say, solve, countTry, isSolved } from './state.js';
import { addItem, removeItem, replaceItem, heldItem, itemName, hasItem } from './inventory.js';
import { remember, speak, tubeAdvice } from './foreman.js';
import { addJournalPage } from './journal.js';
import { openOverlay } from './overlays.js';
import { sfx } from './audio.js';
import { thump } from './feedback-fx.js';

const take = (state, key) => {
  state.taken[key] = true;
};

export const HOTSPOTS = [
  {
    id: 'stick', name: 'Composing stick', rect: { x: 292, y: 2, w: 324, h: 58 }, pill: { x: 92, y: 18 }, main: true,
    verb: (s) => (hasItem(s, 'mirror') ? 'MIRROR' : 'LOOK'),
    act(state, item) {
      countTry(state, 'look:stick');
      remember(state, 'look:stick');
      openOverlay(state, 'mirror');
      if (item && item !== 'mirror') say(state, `The ${itemName(state, item)} does nothing to lead type on a wall.`);
    },
  },
  {
    id: 'clock', name: 'Wall clock', rect: { x: 734, y: 16, w: 64, h: 64 }, pill: { x: 690, y: 84 },
    verb: () => 'LOOK',
    act(state) {
      remember(state, 'look:clock');
      say(state, 'The clock says the night is nearly over. At midnight the press runs by itself — the machine-room boy has his orders.');
    },
  },
  {
    id: 'poster', name: 'Poster', rect: { x: 620, y: 24, w: 92, h: 122 }, pill: { x: 626, y: 150 },
    verb: () => 'READ',
    act(state) {
      remember(state, 'look:poster');
      say(state, '“SINAR TIMBAL — the truth, the right way round.” Someone has scratched underneath: “type never is.”');
    },
  },
  {
    id: 'window', name: 'Barred window', rect: { x: 18, y: 48, w: 62, h: 106 }, pill: { x: 10, y: 160 },
    verb: () => 'LOOK',
    act(state) {
      remember(state, 'look:window');
      say(state, 'Rain on the bars, and the moon over the harbour. Too high, too narrow. The door is the only way.');
    },
  },
  {
    id: 'tube', name: 'Speaking tube', rect: { x: 26, y: 186, w: 58, h: 66 }, pill: { x: 10, y: 258 }, main: true,
    verb: () => 'TALK',
    act(state) {
      remember(state, 'talk:tube');
      sfx('hint');
      speak(state, tubeAdvice(state));
      say(state, 'You lean to the brass mouthpiece. A dry old voice answers from somewhere below.');
    },
  },
  {
    id: 'lamp', name: 'Lamp chain', rect: { x: 470, y: 126, w: 30, h: 40 }, pill: { x: 506, y: 136 },
    verb: () => 'PULL',
    act(state) {
      remember(state, 'pull:lamp');
      state.flags.lampBright = !state.flags.lampBright;
      sfx('tick');
      say(state, state.flags.lampBright ? 'Click. The lamp burns brighter; every shadow in the room jumps.' : 'Click. The lamp settles back to its old yellow.');
    },
  },
  {
    id: 'cases', name: 'Type cases', rect: { x: 104, y: 108, w: 192, h: 96 }, pill: { x: 108, y: 196 },
    verb: () => 'SEARCH',
    act(state) {
      remember(state, 'search:cases');
      say(state, 'Hundreds of little compartments, each with its letter. One drawer below wears a brass padlock: the drawer marked HEAD.');
    },
  },
  {
    id: 'padlock', name: 'HEAD drawer', rect: { x: 112, y: 284, w: 176, h: 34 }, pill: { x: 150, y: 322 }, main: true, lock: 'drawer',
    verb: (s) => (s.flags.drawerOpen ? 'SEARCH' : 'UNLOCK'),
    act(state, item) {
      if (state.flags.drawerOpen) {
        say(state, 'The HEAD drawer is empty now except for a smell of lead and turpentine.');
        return;
      }
      if (item === 'key_inky') {
        countTry(state, 'padlock');
        remember(state, 'fail:padlock-inky');
        sfx('nope');
        say(state, 'The key slides in, slick with ink, and spins uselessly. You need it clean.');
        return;
      }
      if (item === 'key') {
        removeItem(state, 'key');
        state.flags.drawerOpen = true;
        state.animTargets.drawer = 1;
        solve(state, 'drawer');
        remember(state, 'open:drawer');
        sfx('unlock');
        setTimeout(() => sfx('drawer'), 160);
        addItem(state, 'mirror');
        addItem(state, 'sort');
        addJournalPage(state, 4);
        say(state, `Click. The HEAD drawer rolls out: a printer's mirror, one lead sort with a “${state.puzzle.sortLetter}” cut backwards, and a journal page.`);
        return;
      }
      countTry(state, 'padlock');
      remember(state, 'fail:padlock');
      sfx('nope');
      say(state, item ? `The ${itemName(state, item)} won't open a padlock.` : 'A brass padlock stamped S.T. on the drawer marked HEAD. It wants a small key.');
    },
  },
  {
    id: 'forme', name: 'Press bed', rect: { x: 400, y: 290, w: 124, h: 44 }, pill: { x: 392, y: 352 }, main: true,
    verb: (s) => (heldItem(s) ? 'SET' : 'LOOK'),
    act(state, item) {
      if (item === 'sort') {
        removeItem(state, 'sort');
        state.flags.sortSet = true;
        solve(state, 'sort');
        remember(state, 'set:sort');
        sfx('tick');
        say(state, `You drop the “${state.puzzle.sortLetter}” into the gap and tighten the quoins. The headline is whole.`);
        return;
      }
      if (item === 'roller_inked') {
        if (state.ink <= 0) {
          say(state, 'The roller is dry again. The tin is scraped empty.');
          return;
        }
        state.flags.formeInked = true;
        state.ink -= 1;
        solve(state, 'ink');
        remember(state, 'ink:forme');
        sfx('squelch');
        say(state, 'You run the roller over the forme twice. The lead goes glossy black.');
        return;
      }
      if (item === 'roller') {
        say(state, 'A dry roller on a dry forme. Ink it at the tin first.');
        return;
      }
      if (item === 'paper') {
        removeItem(state, 'paper');
        state.flags.paperLoaded = true;
        remember(state, 'load:paper');
        sfx('paper');
        say(state, 'You lay the proof paper on the tympan and fold the frisket down over it.');
        return;
      }
      openOverlay(state, 'press');
      remember(state, 'look:forme');
    },
  },
  {
    id: 'lever', name: 'Press bar', rect: { x: 540, y: 186, w: 112, h: 70 }, pill: { x: 560, y: 254 }, main: true,
    verb: () => 'PULL',
    act(state) {
      const f = state.flags;
      if (f.proofPulled) {
        say(state, 'You already have the proof. The ink in the tin will not stretch to another.');
        return;
      }
      state.animTargets.lever = 1;
      setTimeout(() => { state.animTargets.lever = 0; }, 450);
      if (!f.sortSet || !f.formeInked || !f.paperLoaded) {
        countTry(state, 'press');
        remember(state, 'fail:press');
        sfx('nope');
        const missing = !f.sortSet ? 'the headline has a hole — the quoins will not lock' : !f.formeInked ? 'the forme is dry — no ink, no print' : 'there is no paper on the tympan';
        say(state, `The bar swings and stops: ${missing}.`);
        return;
      }
      sfx('press');
      thump(state, 1);
      f.proofPulled = true;
      f.paperLoaded = false;
      solve(state, 'proof');
      remember(state, 'pull:proof');
      addItem(state, 'proof');
      openOverlay(state, 'proof');
      say(state, 'THUD. You peel the sheet off the forme. Tomorrow’s front page, the right way round at last.');
    },
  },
  {
    id: 'rounce', name: 'Rounce', rect: { x: 306, y: 314, w: 52, h: 50 }, pill: { x: 254, y: 366 },
    verb: () => 'TURN',
    act(state) {
      remember(state, 'turn:rounce');
      state.anim.rounceTarget = (state.anim.rounceTarget ?? 0) + Math.PI;
      sfx('ratchet');
      say(state, 'The rounce turns and the bed rumbles along its rails, and back.');
    },
  },
  {
    id: 'paperstack', name: 'Newsprint stack', rect: { x: 600, y: 316, w: 124, h: 104 }, pill: { x: 616, y: 424 },
    verb: () => 'SEARCH',
    act(state) {
      remember(state, 'search:paperstack');
      sfx('paper');
      say(state, 'Bundles of coarse newsprint for the morning run. Too rough for a proof — proofing paper is kept somewhere drier.');
    },
  },
  {
    id: 'basket', name: 'Waste basket', rect: { x: 256, y: 376, w: 62, h: 74 }, pill: { x: 236, y: 454 },
    verb: () => 'SEARCH',
    act(state) {
      remember(state, 'search:basket');
      sfx('paper');
      const fresh = addJournalPage(state, 2);
      say(state, fresh ? 'Among the spoiled proofs: a torn journal page, and a proof that reads perfectly though its type read backwards.' : 'Spoiled proofs, every one of them readable. Printing turns type the right way round.');
    },
  },
  {
    id: 'safe', name: 'Safe keypad', rect: { x: 18, y: 330, w: 150, h: 170 }, pill: { x: 10, y: 292 }, main: true, lock: 'safe',
    verb: (s) => (s.flags.safeOpen ? 'SEARCH' : 'ENTER'),
    act(state) {
      if (state.flags.safeOpen) {
        if (!state.taken.safePaper) {
          take(state, 'safePaper');
          addItem(state, 'paper');
          addItem(state, 'roller');
          addJournalPage(state, 3);
          say(state, 'Inside, kept dry: a sheet of proof paper, a composition roller and another journal page.');
        } else say(state, 'The safe is empty.');
        return;
      }
      openOverlay(state, 'keypad');
    },
  },
  {
    id: 'door', name: 'Door letter dial', rect: { x: 720, y: 104, w: 96, h: 270 }, pill: { x: 716, y: 380 }, main: true, lock: 'door',
    verb: (s) => (s.flags.doorOpen ? 'EXIT' : 'TURN'),
    act(state) {
      if (state.flags.doorOpen) {
        state.wantsExit = true;
        return;
      }
      openOverlay(state, 'dial');
    },
  },
  {
    id: 'tin', name: 'Ink tin', rect: { x: 764, y: 372, w: 60, h: 46 }, pill: { x: 756, y: 446 }, main: true,
    verb: (s) => (s.flags.tinOpen ? 'USE' : 'OPEN'),
    act(state, item) {
      if (!state.flags.tinOpen) {
        if (item === 'knife') {
          state.flags.tinOpen = true;
          solve(state, 'tin');
          remember(state, 'open:tin');
          sfx('squelch');
          addItem(state, 'key_inky');
          say(state, 'You work the knife under the lid. It pops — and something hard sits in the ink. A small key, dripping black.');
          return;
        }
        countTry(state, 'tin');
        remember(state, 'fail:tin');
        sfx('nope');
        say(state, 'The lid is glued shut with dried ink. Your fingernails are not enough — something thin and flat might pry it.');
        return;
      }
      if (item === 'roller') {
        replaceItem(state, 'roller', 'roller_inked');
        remember(state, 'ink:roller');
        sfx('squelch');
        say(state, `You roll the roller through the ink until it is evenly black. Ink left in the tin: ${state.ink} dab${state.ink === 1 ? '' : 's'}.`);
        return;
      }
      say(state, `Thick black letterpress ink. Enough for ${state.ink} more forme${state.ink === 1 ? '' : 's'}.`);
    },
  },
  {
    id: 'knife', name: 'Palette knife', rect: { x: 820, y: 394, w: 64, h: 22 }, pill: { x: 830, y: 470 },
    hidden: (s) => s.taken.knife,
    verb: () => 'TAKE',
    act(state) {
      take(state, 'knife');
      addItem(state, 'knife');
      remember(state, 'take:knife');
      say(state, 'A palette knife, its thin blade stiff with old ink. You take it.');
    },
  },
  {
    id: 'journal', name: "Foreman's journal", rect: { x: 868, y: 380, w: 46, h: 30 }, pill: { x: 836, y: 356 },
    verb: () => 'READ',
    act(state) {
      addJournalPage(state, 1);
      remember(state, 'read:journal');
      openOverlay(state, 'journal');
    },
  },
  {
    id: 'stool', name: "Foreman's stool", rect: { x: 170, y: 414, w: 88, h: 92 }, pill: { x: 120, y: 388 },
    verb: () => 'LOOK',
    act(state) {
      remember(state, 'look:stool');
      say(state, 'His stool, and his black peci on it — grey with dust, as if nobody has sat here for years. The voice in the tube was here a minute ago… wasn’t it?');
    },
  },
  {
    id: 'shelf', name: 'Ink shelf', rect: { x: 608, y: 190, w: 104, h: 40 }, pill: { x: 596, y: 162 },
    verb: () => 'LOOK',
    act(state) {
      remember(state, 'look:shelf');
      say(state, 'Tins of red, blue and gold ink, all dried solid. Only the black tin on the bench is still wet.');
    },
  },
  {
    id: 'apron', name: 'Apron on a hook', rect: { x: 838, y: 146, w: 66, h: 150 }, pill: { x: 800, y: 300 },
    verb: () => 'SEARCH',
    act(state) {
      remember(state, 'search:apron');
      if (!state.taken.rag) {
        take(state, 'rag');
        addItem(state, 'rag');
        say(state, 'A heavy canvas apron, stiff with forty years of ink. In the pocket: an oily rag.');
      } else say(state, 'Nothing else in the pockets but a stub of pencil and a tram ticket from 1958.');
    },
  },
];

export function visibleHotspots(state) {
  return HOTSPOTS.filter((h) => !(h.hidden && h.hidden(state)));
}

export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const r = list[i].rect;
    if (x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h) return list[i];
  }
  return null;
}

export function activateHotspot(state, hotspot) {
  const item = heldItem(state);
  state.moves += 1;
  hotspot.act(state, item);
  if (item && hotspot.id !== 'stick') state.hand = state.inv.includes(item) ? state.hand : -1;
  return isSolved(state, 'door');
}
