// Tidebound Duels (Node 22, standard library only): a lantern-lit card duel
// against the keeper of the drowned lighthouse. Spend lantern-light to summon
// sea-spirits from a 32-card deck, trade blows across two rows, respect Guard,
// Mend, Spark, Rally, Draw and Swift, kindle your lantern for a point of burn,
// and bring the rival keeper's life to zero before yours fades. Three rival
// keepers, synthesized WebAudio chimes, mouse and keyboard play, and every
// card picture drawn as layered SVG by the game's own code.
//
// The game is this directory's game/ folder: one static index.html a desktop
// browser loads offline, with no library and no network request. This program
// copies game/ and screenshots/ from beside this file into the output folder
// and writes dossier.json there with the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: four screenshots at most, each under 256 KiB, and the
// dossier text (the game's source outline) under 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Tidebound Duels: game, screenshots and dossier.json written to', out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written:', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
