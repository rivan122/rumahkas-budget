// RumahKas — the hand-in program (Node 22, standard library only).
//
// The site itself is plain static files under app/: a household budget ledger
// with no build step and nothing fetched from the network. This program's only
// job is to gather the entry for the scorer: copy app/ and screenshots/ into
// the output directory, then write dossier.json there with the vendored
// make.fun library, which summarises the site for the judge. The vendored
// file stays untouched — the scorer rebuilds the dossier from its own copy
// and compares the two byte for byte.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The caps the scorer enforces: 160 KiB of dossier text, at most 4
// screenshots of 256 KiB each, app/ within 993 entries and 16 MiB.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const repoRoot = dirname(fileURLToPath(import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

function copyTree(source, target) {
  mkdirSync(target, { recursive: true });
  for (const entry of readdirSync(source)) {
    const from = join(source, entry);
    const to = join(target, entry);
    if (statSync(from).isDirectory()) copyTree(from, to);
    else copyFileSync(from, to);
  }
}

function gatherEntry() {
  mkdirSync(destination, { recursive: true });
  copyTree(join(repoRoot, 'app'), join(destination, 'app'));
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) copyTree(shots, join(destination, 'screenshots'));
  const dossier = buildDossier(destination, DOSSIER_CAPS);
  writeFileSync(join(destination, 'dossier.json'), dossier);
}

gatherEntry();
