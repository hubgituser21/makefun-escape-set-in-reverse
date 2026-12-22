// Seeded variation: every game draws its own safe code and its own door word.
// The count of variations shown in the content bar is computed here, not typed in.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const DIGIT_WORDS = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];

/** Five-letter words of the print shop, in Indonesian, with what they mean. */
export const DOOR_WORDS = [
  ['FAJAR', 'dawn'],
  ['TINTA', 'ink'],
  ['TIMAH', 'lead'],
  ['KABAR', 'news'],
  ['HURUF', 'letter'],
  ['SINAR', 'ray of light'],
  ['WARTA', 'tidings'],
  ['EMBUN', 'dew'],
  ['CETAK', 'to print'],
  ['LAMPU', 'lamp'],
  ['SURAT', 'letter, a note'],
  ['BULAN', 'moon'],
  ['PAGAR', 'fence'],
  ['KERIS', 'dagger'],
];

export const CODE_LENGTH = 4;
export const SEED_VARIATIONS = 10 ** CODE_LENGTH * DOOR_WORDS.length;

export function randomSeed() {
  return (Math.random() * 2 ** 31) >>> 0;
}

/** The puzzle answers for one seed: the 4-digit safe code and the door word (entered reversed). */
export function makePuzzle(seed) {
  const rand = mulberry32(seed);
  const code = [];
  for (let i = 0; i < CODE_LENGTH; i++) code.push(Math.floor(rand() * 10));
  return puzzleFrom(code, Math.floor(rand() * DOOR_WORDS.length));
}

/** One room of the 140,000: a code and a door word. tools/prove-rooms.mjs walks every one of them. */
export function puzzleFrom(code, wordIndex) {
  const [word, meaning] = DOOR_WORDS[wordIndex];
  return {
    code,
    word,
    meaning,
    reversed: [...word].reverse().join(''),
    sortLetter: word[0],
  };
}
