// FridayFind — a black-friday-deal-finder-01 entry (Node 22, standard library
// only). The site is this directory's app/ folder: plain static files a
// browser opens at app/index.html (no build step, no library, no network
// request). Its 95 deals were found and checked by the maker on the live web
// on 27–28 Nov 2026 and live in app/data.js, each with its store, sale price,
// usual price, store link, check time, source and an honest verdict.
// This program hands it in: it copies app/ and screenshots/ from beside this
// file to $MAKEFUN_OUTPUT_DIR (default /output) and writes dossier.json, the
// summary the judge reads, with the vendored make.fun library. Leave
// vendor/makefun-frontend.ts as it is: the scorer requires dossier.json to be
// byte for byte what its own copy writes.
//
// Two genuine additions over a plain copy:
//   1. Pre-flight validation BEFORE copying: refuse with a clear error if the
//      screenshots break the scorer caps (more than 4 files, or any over 256 KiB),
//      or if app/ breaks its caps (more than 993 files/dirs, or more than 16 MiB).
//   2. Determinism self-check: build the dossier twice into two temp dirs and
//      compare bytes; fail loudly if they differ.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Scorer caps (reference/gate.json): text_max_bytes shapes the bytes; the rest
// refuse an entry the scorer would refuse.
const DOSSIER_OPTS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function fail(message) {
  console.error('main.ts: ' + message);
  process.exit(1);
}

// --- 1. Pre-flight validation, before anything is copied. ---
// Deals-data sanity: every deal must have a unique id, a known store and
// category, and a sale price below its usual price. A bad row fails loudly
// here instead of shipping a board that lies about a discount.
{
  const { deals, CATEGORIES, STORES } = await import('./app/data.js');
  const seen = new Set();
  for (const d of deals) {
    if (!d.id || seen.has(d.id)) fail(`duplicate or missing deal id: ${d.id}`);
    seen.add(d.id);
    if (!STORES.includes(d.store)) fail(`deal ${d.id} names unknown store: ${d.store}`);
    if (!CATEGORIES.some((c) => c.id === d.category)) fail(`deal ${d.id} names unknown category: ${d.category}`);
    if (!(d.price > 0 && d.was > d.price)) fail(`deal ${d.id} has a price that is not below its usual price: ${d.price} vs ${d.was}`);
    if (!d.url || !d.checked || !d.source || !d.verdict || !d.note) fail(`deal ${d.id} is missing url, checked, source, verdict or note`);
  }
  console.log(`deals data OK: ${deals.length} deals, ${seen.size} unique ids, all priced below usual`);
}

function walkApp(dir) {
  let entries = 0;
  let bytes = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    entries += 1;
    if (st.isDirectory()) {
      const sub = walkApp(p);
      entries += sub.entries;
      bytes += sub.bytes;
    } else {
      bytes += st.size;
    }
  }
  return { entries, bytes };
}

const shotsDir = join(here, 'screenshots');
const shotNames = existsSync(shotsDir) ? readdirSync(shotsDir).filter((n) => statSync(join(shotsDir, n)).isFile()) : [];
if (shotNames.length > DOSSIER_OPTS.screenshots.max) {
  fail(`too many screenshots: ${shotNames.length} files (max ${DOSSIER_OPTS.screenshots.max})`);
}
for (const name of shotNames) {
  const size = statSync(join(shotsDir, name)).size;
  if (size > DOSSIER_OPTS.screenshots.max_bytes) {
    fail(`screenshot ${name} is ${size} bytes (max ${DOSSIER_OPTS.screenshots.max_bytes})`);
  }
}
const appDir = join(here, 'app');
const appStats = walkApp(appDir);
if (appStats.entries > DOSSIER_OPTS.app_max_files) {
  fail(`app/ has ${appStats.entries} files/dirs (max ${DOSSIER_OPTS.app_max_files})`);
}
if (appStats.bytes > DOSSIER_OPTS.app_max_bytes) {
  fail(`app/ totals ${appStats.bytes} bytes (max ${DOSSIER_OPTS.app_max_bytes})`);
}
console.log(`pre-flight OK: ${shotNames.length} screenshots, app/ ${appStats.entries} entries, ${appStats.bytes} bytes`);

// --- Copy app/ and screenshots/ into the output dir. ---
mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// --- 2. Determinism self-check: build the dossier twice, into two temp dirs,
// and compare bytes before trusting either copy. ---
function buildIntoTemp() {
  const tmp = mkdtempSync(join(tmpdir(), 'fridayfind-dossier-'));
  try {
    cpSync(appDir, join(tmp, 'app'), { recursive: true });
    mkdirSync(join(tmp, 'screenshots'), { recursive: true });
    if (existsSync(shotsDir)) cpSync(shotsDir, join(tmp, 'screenshots'), { recursive: true });
    return buildDossier(tmp, DOSSIER_OPTS);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

const first = buildIntoTemp();
const second = buildIntoTemp();
// buildDossier returns a Uint8Array: compare bytes, not object identity
// (two distinct Uint8Arrays are never === even with identical bytes).
if (!Buffer.from(first).equals(Buffer.from(second))) fail('dossier is not deterministic across two builds');
console.log(`determinism OK: dossier ${first.length} bytes, identical across two builds`);

// --- 3. Write the real dossier into the output dir. ---
writeFileSync(join(out, 'dossier.json'), buildDossier(out, DOSSIER_OPTS));
console.log(`wrote ${join(out, 'dossier.json')}`);
