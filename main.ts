// Gobble or Gone — the entry program (Node 22, standard library only).
// Copies game/ and screenshots/ from this repository to the output directory
// and writes /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = resolve(import.meta.dirname);
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(srcDir, destDir) {
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.isSymbolicLink()) {
      throw new Error('refusing symbolic link: ' + join(srcDir, entry.name));
    }
    const src = join(srcDir, entry.name);
    const dest = join(destDir, entry.name);
    if (entry.isDirectory()) {
      mkdirSync(dest, { recursive: true });
      copyTree(src, dest);
    } else if (entry.isFile()) {
      cpSync(src, dest);
    } else {
      throw new Error('refusing non-regular file: ' + src);
    }
  }
}

function verifyOutput() {
  const top = readdirSync(OUTPUT_DIR).sort();
  const expected = ['dossier.json', 'game', 'screenshots'];
  if (JSON.stringify(top) !== JSON.stringify(expected)) {
    throw new Error('unexpected output layout: ' + top.join(', '));
  }
  const dossier = JSON.parse(readFileSync(join(OUTPUT_DIR, 'dossier.json'), 'utf8'));
  if (dossier.schema !== 'makefun/dossier/v1') {
    throw new Error('dossier schema mismatch: ' + String(dossier.schema));
  }
  return dossier;
}

function main() {
  const gameDir = join(REPO_ROOT, 'game');
  const shotsDir = join(REPO_ROOT, 'screenshots');
  if (!existsSync(gameDir) || !statSync(gameDir).isDirectory()) {
    throw new Error('game/ is missing from the repository');
  }
  if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) {
    throw new Error('screenshots/ is missing from the repository');
  }

  // Clear only the OUTPUT_DIR contents — never remove OUTPUT_DIR itself:
  // in the grader /output is a mount point whose parent is not writable,
  // so removing it fails EACCES. Locally the same code is safe either way.
  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  } else {
    for (const entry of readdirSync(OUTPUT_DIR)) {
      rmSync(join(OUTPUT_DIR, entry), { recursive: true, force: true });
    }
  }
  mkdirSync(join(OUTPUT_DIR, 'game'), { recursive: true });
  mkdirSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true });

  copyTree(gameDir, join(OUTPUT_DIR, 'game'));
  copyTree(shotsDir, join(OUTPUT_DIR, 'screenshots'));

  const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
  verifyOutput();

  const gameFiles = readdirSync(join(OUTPUT_DIR, 'game'), { recursive: true }).length;
  const shotFiles = readdirSync(join(OUTPUT_DIR, 'screenshots')).length;
  console.log('Gobble or Gone handed in: ' + gameFiles + ' game entries, ' + shotFiles + ' screenshots, dossier.json ' + dossier.length + ' bytes');
}

main();
