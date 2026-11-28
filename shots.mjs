// Takes the 4 screenshots in shots.json with headless Chromium (Playwright):
// serves app/ on port 8902, opens each route, waits for window.__shotReady,
// and saves a JPEG into screenshots/. Fails loudly on any console error or page
// error, and re-shoots at lower quality if a file would break the 256 KiB cap
// (quality 88, down by 8, floor 55).
//
//   node shots.mjs

import { spawn } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire('/home/hatch/workspace/makefun/best-game-01-tools/package.json');
const { chromium } = require('playwright');

const here = fileURLToPath(new URL('.', import.meta.url));
const PORT = 8902;
const SHOTS = JSON.parse(readFileSync(new URL('./shots.json', import.meta.url), 'utf8'));
const CHROME = '/home/hatch/workspace/makefun/best-game-01-tools/chrome-headless-shell/chrome-headless-shell';

function waitForServer(url, timeoutMs = 15000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      fetch(url).then(() => resolve()).catch(() => {
        if (Date.now() - started > timeoutMs) reject(new Error('server did not start: ' + url));
        else setTimeout(tick, 200);
      });
    };
    tick();
  });
}

const server = spawn(process.execPath, ['serve.ts', '--port', String(PORT)], { cwd: here, stdio: 'ignore' });
let failed = false;
try {
  await waitForServer(`http://127.0.0.1:${PORT}/`);
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-gpu'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push('console: ' + message.text());
  });
  page.on('pageerror', (error) => errors.push('pageerror: ' + error.message));
  for (const shot of SHOTS) {
    await page.setViewportSize({ width: shot.viewport.width, height: shot.viewport.height });
    await page.goto(`http://127.0.0.1:${PORT}/${shot.path}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
    const path = here + 'screenshots/' + shot.file;
    let quality = 88;
    await page.screenshot({ path, type: 'jpeg', quality });
    let bytes = statSync(path).size;
    while (bytes > 262144 && quality > 55) {
      quality -= 8;
      await page.screenshot({ path, type: 'jpeg', quality });
      bytes = statSync(path).size;
    }
    console.log(`${shot.file}: ${bytes} bytes (quality ${quality})`);
    if (bytes > 262144) {
      failed = true;
      console.error(`${shot.file} still over 262144 bytes at quality 55`);
    }
  }
  await browser.close();
  if (errors.length) {
    failed = true;
    for (const e of errors) console.error(e);
  }
} finally {
  server.kill();
}

if (failed) {
  console.error('Screenshots FAILED');
  process.exit(1);
}
console.log('All screenshots OK, no console/page errors.');
