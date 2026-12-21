// SET IN REVERSE — hand-in program (Node 22, standard library only).
//
// The game is the static folder game/ (plain HTML, CSS and ES modules, no library, no network).
// This program copies game/ and screenshots/ next to it into the output directory and writes
// dossier.json there with buildDossier from the unchanged make.fun library in vendor/.
//
//   local run:  MAKEFUN_OUTPUT_DIR=out node main.ts
//   grader run: writes to /output

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's limits for this bounty (RULES.txt, "The gate").
const SCORER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyFolder(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

/** A short, human summary of what went into the output, printed after a successful run. */
function describeOutput(): string {
  let files = 0;
  let bytes = 0;
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else {
        files++;
        bytes += lstatSync(path).size;
      }
    }
  };
  walk(join(outputDir, 'game'));
  const shots = readdirSync(join(outputDir, 'screenshots')).filter((n) => !n.startsWith('.'));
  return `game/: ${files} files, ${bytes} bytes; screenshots/: ${shots.length} (${shots.join(', ')})`;
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });
  copyFolder('game');
  copyFolder('screenshots');
  try {
    const dossier = buildDossier(outputDir, SCORER_CAPS);
    writeFileSync(join(outputDir, 'dossier.json'), dossier);
    console.log(`dossier.json written (${dossier.length} bytes). ${describeOutput()}`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: buildDossier refused the entry: ${err.message}`);
    process.exitCode = 1;
  }
}

main();
