// The clue in plain sight: the composing stick on the wall, its lead type set backwards.
// Close up it is still backwards; held to the printer's mirror it reads as the safe's code.

import { CARD } from './layout.js';
import { font, roundRect, SANS, TYPE, SERIF, drawMirroredText } from './text.js';
import { INK, FADED, RED } from './inks.js';
import { drawCard } from './overlays.js';
import { hasItem } from './inventory.js';
import { solve, say } from './state.js';
import { remember } from './foreman.js';
import { stickLine, codeString } from './clues.js';
import { DIGIT_WORDS } from './seed.js';
import { sfx } from './audio.js';

export const mirrorView = {
  open(state) {
    if (hasItem(state, 'mirror')) {
      if (!state.flags.mirrorRead) {
        state.flags.mirrorRead = true;
        solve(state, 'mirror');
        remember(state, 'read:mirror');
        sfx('glint');
      }
      say(state, `You hold the mirror up to the stick. In the glass the line turns the right way round: ${stickLine(state)}.`);
    } else {
      say(state, 'Lead type, set the way type is always set: backwards. You can make out letters, but not the sense.');
    }
  },
  draw(ctx, state) {
    drawCard(ctx, 'THE COMPOSING STICK ON THE WALL', 'A clue in plain sight: it has hung here, backwards, since you came in.');
    const line = stickLine(state);
    // the stick, big
    const sx = CARD.x + 30;
    const sy = CARD.y + 86;
    ctx.fillStyle = '#2a2d33';
    roundRect(ctx, sx, sy, CARD.w - 60, 86, 8);
    ctx.fill();
    ctx.fillStyle = '#9aa0a8';
    roundRect(ctx, sx + 12, sy + 12, CARD.w - 84, 62, 4);
    ctx.fill();
    ctx.fillStyle = '#141518';
    font(ctx, 36, 'bold', TYPE);
    drawMirroredText(ctx, line, sx + (CARD.w - 60) / 2, sy + 56);
    ctx.fillStyle = FADED;
    font(ctx, 14, 'bold', SANS);
    ctx.fillText('AS IT HANGS: BACKWARDS, LIKE ALL TYPE', sx, sy + 108);
    // the mirror
    const mx = CARD.x + CARD.w / 2;
    const my = CARD.y + 330;
    const held = hasItem(state, 'mirror') || state.flags.mirrorRead;
    ctx.fillStyle = '#7a5216';
    ctx.beginPath();
    ctx.ellipse(mx, my, 380, 100, 0, 0, Math.PI * 2);
    ctx.fill();
    const glass = ctx.createLinearGradient(mx, my - 90, mx, my + 90);
    glass.addColorStop(0, held ? '#fff8dc' : '#4a5a66');
    glass.addColorStop(1, held ? '#d9b46a' : '#1a242c');
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.ellipse(mx, my, 366, 88, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'center';
    if (held) {
      ctx.fillStyle = INK;
      font(ctx, 34, 'bold', TYPE);
      ctx.fillText(line, mx, my - 14);
      const words = state.puzzle.code.map((d) => DIGIT_WORDS[d]).join(' · ');
      ctx.fillStyle = FADED;
      font(ctx, 14, 'bold', SANS);
      ctx.fillText(words, mx, my + 12);
      ctx.fillStyle = RED;
      font(ctx, 34, 'bold', TYPE);
      ctx.fillText(`MIRROR READS: ${codeString(state)}`, mx, my + 52);
    } else {
      ctx.fillStyle = 'rgba(200,220,240,0.5)';
      font(ctx, 20, 'italic', SERIF);
      ctx.fillText('A mirror would turn this line the right way round.', mx, my + 4);
      font(ctx, 15, 'normal', SANS);
      ctx.fillText('Compositors proofread type with one. Where would a foreman keep his?', mx, my + 32);
    }
    ctx.textAlign = 'left';
  },
};
