// ASHEN ATLAS — entry program (Node 22, standard library only).
//
// The game itself is the static site in game/ (open game/index.html in a
// desktop browser; it plays fully offline). This program is the hand-in
// step: it copies game/ and screenshots/ into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes
// dossier.json there with the vendored make.fun library, under the same
// caps the scorer applies, so a local run surfaces any refusal early.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(root, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer: dossier text budget, at most 4 screenshots of
// 256 KiB, and the game tree limits (file count, total bytes, path length).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`ASHEN ATLAS handed in: game/ + screenshots/ copied to ${out}, dossier.json ${dossier.length} bytes.`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`Dossier refused (${err.limit ?? 'rule'}): ${err.message}`);
    console.error('Fix the named file, then run again locally before submitting.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
