// Pak Darmo, the old foreman who talks down the speaking tube. He remembers what you do
// (every distinct action is one memory) and his lines react to it — and quietly point the way.

import { font, SERIF, SANS, roundRect, drawWrapped, fitText } from './text.js';

/** One line per remembered action that he has an opinion about. */
export const DARMO_REACTIONS = {
  'look:stick': 'That line on the wall? I set it myself, back to front, as type always is. Only a mirror reads it the right way.',
  'look:clock': 'Ten to midnight. At twelve the press starts on its own. Mind your fingers, nak.',
  'look:poster': '“Truth, the right way round.” The owner had that printed. He never set a line of type in his life.',
  'look:window': 'Bars on the window since the riots. Nobody leaves the composing room but by the door.',
  'search:cases': 'Every letter in its box, every box in its case. Except one drawer. I kept that one locked.',
  'fail:tin': 'The ink tin? Glued shut with its own ink. A knife blade under the lid, that is how we did it.',
  'open:tin': 'Ah — so that is where I hid the key. In the ink. Nobody looks in the ink.',
  'fail:padlock-inky': 'Inky key, slippery lock. Wipe it. My apron always had a rag in the pocket.',
  'fail:padlock': 'That padlock wants its key. Brass, small, stamped S.T.',
  'combine:key+rag': 'Clean brass. You would have made a good apprentice.',
  'open:drawer': 'My mirror! And the last sort of the headline. I took it out so nobody could print without me.',
  'read:mirror': 'Now you read like a compositor. Four numbers — the paper safe likes numbers.',
  'fail:keypad': 'Wrong numbers make the safe sulk. Read the wall again — in the glass.',
  'open:safe': 'Paper and the roller. Ink the roller at the tin, then ink the forme on the bed.',
  'ink:roller': 'Black and tacky. Roll it over the forme, not the platen.',
  'set:sort': 'There. The headline is whole. Now the quoins will lock.',
  'ink:forme': 'Good, even ink. Paper on the tympan, then pull the bar.',
  'load:paper': 'Paper laid. Now — pull. Like you mean it.',
  'fail:press': 'The press does nothing for a half-made forme. Sort, ink, paper. Then pull.',
  'pull:proof': 'Read the proof. It tells the door its word — but the door is lead too, nak.',
  'fail:dial-forward': 'Right letters, wrong way. Type is set backwards. So is the way out.',
  'fail:dial': 'The dial does not know that word. The proof knows it.',
  'combine:mirror+proof': 'See? Through the glass it runs backwards. That is how the door wants it.',
  'search:basket': 'My spoiled proofs. I wrote in the margins when the nights were long.',
  'search:apron': 'My old apron. Forty years of ink. Keep the rag.',
  'read:journal': 'You read my notes? Then you know why this edition matters.',
  'pull:lamp': 'More light? The shadows in here were always longer than the room.',
  'turn:rounce': 'Easy on the rounce. The bed runs in, the bed runs out. That is all it does.',
  'look:stool': 'Leave my stool be, nak. I will sit on it again when the edition is out.',
  'look:shelf': 'The coloured inks dried up when the owner stopped paying for them. Black is all we need tonight.',
  'open:door': 'Go on. Take the proof with you. Somebody should read the last edition.',
};

/** How he puts each memory into words, for the "remembers" list. */
const MEMORY_WORDS = {
  'look:stick': 'stared at my backwards line',
  'look:clock': 'watched the clock',
  'look:poster': 'read the owner’s poster',
  'look:window': 'tried the window bars',
  'search:cases': 'went through my type cases',
  'fail:tin': 'clawed at the ink tin',
  'take:knife': 'took my palette knife',
  'open:tin': 'fished a key out of the ink',
  'fail:padlock-inky': 'tried an inky key in my padlock',
  'fail:padlock': 'rattled my padlock',
  'combine:key+rag': 'wiped the key on my rag',
  'open:drawer': 'opened my HEAD drawer',
  'read:mirror': 'read the wall in my mirror',
  'fail:keypad': 'punched a wrong code',
  'open:safe': 'opened the paper safe',
  'ink:roller': 'inked my roller',
  'set:sort': 'set the missing sort',
  'ink:forme': 'inked the forme',
  'load:paper': 'laid paper on the tympan',
  'fail:press': 'pulled the bar too early',
  'pull:proof': 'pulled the last proof',
  'fail:dial-forward': 'dialled the word forwards',
  'fail:dial': 'dialled a wrong word',
  'search:basket': 'dug through my waste basket',
  'search:apron': 'searched my apron',
  'read:journal': 'read my journal',
  'pull:lamp': 'played with the lamp',
  'turn:rounce': 'turned the rounce',
  'talk:tube': 'called down the tube',
  'open:door': 'opened the door',
  'look:stool': 'looked at my stool',
  'look:shelf': 'checked my ink shelf',
};

export function memoryWords(key) {
  if (MEMORY_WORDS[key]) return MEMORY_WORDS[key];
  if (key.startsWith('hint:')) return 'asked me for a hint';
  return key.replace(':', ' the ').replace(/[-+]/g, ' ');
}

export function remember(state, key) {
  const isNew = !state.memory.includes(key);
  if (isNew) state.memory.push(key);
  const line = DARMO_REACTIONS[key];
  if (line && (isNew || key.startsWith('fail'))) speak(state, line);
  return isNew;
}

export function speak(state, line) {
  state.darmo = { line, at: state.elapsed };
}

/** What he says when you talk into the tube: one nudge for wherever you are in the chain. */
export function tubeAdvice(state) {
  const tries = (k) => state.tries[k] ?? 0;
  const f = state.flags;
  const solved = (id) => state.solved.includes(id);
  if (!solved('tin')) return state.taken.knife ? 'You have a knife. The ink tin on the bench has a stubborn lid.' : 'Look on the workbench, nak. A compositor is never without his palette knife.';
  if (!solved('key')) return 'An inky key will not turn. My apron hangs on the wall — check the pocket.';
  if (!solved('drawer')) return 'The padlocked drawer, under the type cases. Use the key on it.';
  if (!solved('mirror')) return `You walked past my line on the wall ${Math.max(1, tries('look:stick'))} time(s). Hold the mirror to it.`;
  if (!solved('safe')) return 'The safe by your left knee. Four numbers, from the wall, through the glass.';
  if (!solved('ink')) return 'The roller is dry. Ink lives in the tin.';
  if (!solved('sort')) return 'The forme on the press bed has a hole in its headline. You carry the sort that fills it.';
  if (!solved('proof')) {
    if (!f.formeInked) return 'Roll the inked roller over the forme on the bed.';
    if (!f.paperLoaded) return 'Lay the proof paper on the press.';
    return 'Everything is set. Pull the bar.';
  }
  if (!solved('door')) return tries('dial-forward') > 0 ? 'Backwards, nak. As the type sits in the forme.' : 'The door dial wants the red word from the proof. But remember what type is.';
  return 'The door is open. What are you waiting for?';
}

/** His portrait, as seen through the brass grille of the speaking tube. */
export function drawDarmoPortrait(ctx, x, y, w, h, talking) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 10);
  ctx.clip();
  const bg = ctx.createRadialGradient(x + w / 2, y + h * 0.4, 4, x + w / 2, y + h / 2, w);
  bg.addColorStop(0, '#6b4a26');
  bg.addColorStop(1, '#1b120a');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  const cx = x + w / 2;
  const cy = y + h * 0.52;
  const s = w / 90;
  // shoulders and shirt
  ctx.fillStyle = '#d6cbb0';
  ctx.beginPath();
  ctx.ellipse(cx, y + h + 6 * s, 44 * s, 30 * s, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2c3a4a';
  ctx.beginPath();
  ctx.moveTo(cx - 10 * s, y + h - 22 * s);
  ctx.lineTo(cx, y + h);
  ctx.lineTo(cx + 10 * s, y + h - 22 * s);
  ctx.fill();
  // face
  const skin = ctx.createLinearGradient(cx - 24 * s, cy, cx + 24 * s, cy);
  skin.addColorStop(0, '#7a4a2a');
  skin.addColorStop(0.5, '#a8704a');
  skin.addColorStop(1, '#6a3e22');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 21 * s, 27 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // peci
  ctx.fillStyle = '#121012';
  ctx.beginPath();
  ctx.moveTo(cx - 22 * s, cy - 14 * s);
  ctx.lineTo(cx - 19 * s, cy - 32 * s);
  ctx.quadraticCurveTo(cx, cy - 37 * s, cx + 19 * s, cy - 32 * s);
  ctx.lineTo(cx + 22 * s, cy - 14 * s);
  ctx.quadraticCurveTo(cx, cy - 19 * s, cx - 22 * s, cy - 14 * s);
  ctx.fill();
  // glasses
  ctx.strokeStyle = '#d8b25a';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.arc(cx - 9 * s, cy - 2 * s, 6.5 * s, 0, Math.PI * 2);
  ctx.moveTo(cx + 15.5 * s, cy - 2 * s);
  ctx.arc(cx + 9 * s, cy - 2 * s, 6.5 * s, 0, Math.PI * 2);
  ctx.moveTo(cx - 2.5 * s, cy - 3 * s);
  ctx.lineTo(cx + 2.5 * s, cy - 3 * s);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,200,0.25)';
  ctx.beginPath();
  ctx.arc(cx - 9 * s, cy - 2 * s, 6 * s, 0, Math.PI * 2);
  ctx.arc(cx + 9 * s, cy - 2 * s, 6 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0e08';
  ctx.beginPath();
  ctx.arc(cx - 9 * s, cy - 2 * s, 1.8 * s, 0, Math.PI * 2);
  ctx.arc(cx + 9 * s, cy - 2 * s, 1.8 * s, 0, Math.PI * 2);
  ctx.fill();
  // moustache and mouth
  ctx.fillStyle = '#e8e2d6';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 11 * s, 11 * s, 3.6 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1208';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 16 * s, 5 * s, talking ? 3 * s : 1 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  // brass grille over the portrait
  ctx.strokeStyle = 'rgba(214,170,80,0.35)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y + (h / 6) * i);
    ctx.lineTo(x + w, y + (h / 6) * i);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#c9a14a';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
}

/** The foreman's box in the status panel: portrait, memory count and his latest line. */
export function drawDarmoBox(ctx, state, x, y, w, h) {
  ctx.fillStyle = 'rgba(20,14,10,0.92)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#5a4428';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const talking = state.elapsed - state.darmo.at < 2.5 && Math.floor(state.stamp * 8) % 2 === 0;
  drawDarmoPortrait(ctx, x + 10, y + 10, 78, 88, talking);
  ctx.fillStyle = '#f1d38a';
  font(ctx, 19, 'bold', SERIF);
  ctx.fillText('PAK DARMO', x + 100, y + 30);
  font(ctx, 12, 'bold', SANS);
  ctx.fillStyle = '#b9a580';
  ctx.fillText('FOREMAN · ON THE SPEAKING TUBE', x + 100, y + 48);
  ctx.fillStyle = '#c8372d';
  roundRect(ctx, x + 100, y + 60, w - 112, 32, 6);
  ctx.fill();
  ctx.fillStyle = '#fff3dc';
  font(ctx, 13, 'bold', SANS);
  ctx.fillText(`REMEMBERS ${state.memory.length} THINGS`, x + 110, y + 74);
  font(ctx, 11, 'bold', SANS);
  ctx.fillText('YOU DID TONIGHT', x + 110, y + 87);
  // what he says: at most three lines, with room to breathe
  ctx.fillStyle = '#efe2c4';
  font(ctx, 15, 'normal', SERIF);
  drawWrapped(ctx, `“${state.darmo.line}”`, x + 14, y + 124, w - 28, 19, 3);
  // the last two things he remembers you doing, in a ruled box at the foot
  const recent = state.memory.slice(-2).reverse();
  if (recent.length === 0) return;
  const top = y + h - 62;
  ctx.fillStyle = 'rgba(200,55,45,0.12)';
  roundRect(ctx, x + 8, top, w - 16, 54, 6);
  ctx.fill();
  ctx.fillStyle = '#e0574a';
  font(ctx, 11, 'bold', SANS);
  ctx.fillText('HE REMEMBERS YOU…', x + 16, top + 15);
  ctx.fillStyle = '#e2c79a';
  recent.forEach((k, i) => fitText(ctx, `· ${memoryWords(k)}`, x + 16, top + 32 + i * 16, w - 32, 13, 'italic', SERIF));
}

export const DARMO_LINE_COUNT = Object.keys(DARMO_REACTIONS).length;
