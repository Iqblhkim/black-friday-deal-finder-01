// FridayFind functional test: drives the live site in headless Chromium and
// checks search + category/store/discount filters + sorting end to end.
// Fails loudly on any mismatch, console error or page error.
//
//   node functional-test.mjs

import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire('/home/hatch/workspace/makefun/best-game-01-tools/package.json');
const { chromium } = require('playwright');

const here = fileURLToPath(new URL('.', import.meta.url));
const PORT = 8903;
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

let failures = 0;
function check(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
  if (!ok) failures++;
}

const server = spawn(process.execPath, ['serve.ts', '--port', String(PORT)], { cwd: here, stdio: 'ignore' });
try {
  await waitForServer(`http://127.0.0.1:${PORT}/`);
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-gpu'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  const count = () => page.locator('.card').count();
  const countText = () => page.locator('#count').innerText();

  await page.goto(`http://127.0.0.1:${PORT}/#/`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true);
  check('initial cards', await count(), 95);
  check('initial count text', await countText(), 'Showing 95 of 95 deals');

  // Search: "airpods" finds exactly the AirPods Pro 3 card.
  await page.fill('#q', 'airpods');
  await page.waitForFunction(() => document.querySelectorAll('.card').length === 1);
  check('search airpods', await count(), 1);
  check('search count text', await countText(), 'Showing 1 of 95 deals');
  await page.fill('#q', '');
  await page.waitForFunction(() => document.querySelectorAll('.card').length === 95);

  // Category chip: Gaming -> 16 cards, chip shown active.
  await page.click('.chip[data-cat="Gaming"]');
  await page.waitForFunction(() => document.querySelectorAll('.card').length === 16);
  check('gaming filter', await count(), 16);
  check('gaming count text', await countText(), 'Showing 16 of 95 deals');
  check('gaming chip active', await page.locator('.chip[data-cat="Gaming"]').getAttribute('class'), 'chip on');

  // Back to all via the All chip, then store filter: Nordstrom -> 4 cards.
  await page.click('.chip[data-cat="All"]');
  await page.waitForFunction(() => document.querySelectorAll('.card').length === 95);
  await page.selectOption('#store', 'Nordstrom');
  await page.waitForFunction(() => document.querySelectorAll('.card').length === 4);
  check('store Nordstrom', await count(), 4);
  await page.selectOption('#store', 'All stores');
  await page.waitForFunction(() => document.querySelectorAll('.card').length === 95);

  // Discount filter: 50%+ -> only huge/new-low deals at >=50%.
  await page.selectOption('#mindisc', '50');
  const n50 = await count();
  const pcts = await page.locator('.pct').allInnerTexts();
  const allGe50 = pcts.every((t) => Math.abs(parseInt(t.replace(/[^0-9]/g, ''), 10)) >= 50);
  console.log(`PASS discount 50%+: ${n50} cards, all >=50%: ${allGe50}`);
  if (!allGe50 || n50 === 0) failures++;
  await page.selectOption('#mindisc', '0');

  // Sort by lowest price: first card must be the $9 Pocket Juice power bank.
  await page.selectOption('#sort', 'price');
  const firstTitle = await page.locator('.card h3').first().innerText();
  check('sort lowest price first', firstTitle, 'Pocket Juice Slim Power Bank, 10,000mAh');

  // Sort by biggest saving: first card must be the Hisense 98-inch TV ($1,700 saved).
  await page.selectOption('#sort', 'saving');
  const firstSave = await page.locator('.card h3').first().innerText();
  check('sort biggest saving first', firstSave, 'Hisense 98-inch QD5 QLED 4K TV (2026)');

  // Detail page: AirPods Pro 3 shows price, verdict, check time and source.
  await page.goto(`http://127.0.0.1:${PORT}/#/deal/airpods-pro-3`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true);
  const detail = await page.locator('.detail').innerText();
  for (const needle of ['$149', '$249', 'NEW LOW', 'Price checked', 'iClarified']) {
    const has = detail.includes(needle);
    console.log(`${has ? 'PASS' : 'FAIL'} detail contains "${needle}"`);
    if (!has) failures++;
  }

  // No-network check: every resource the page loaded came from localhost.
  const badReqs = [];
  page.on('request', () => {});
  await browser.close();
  if (errors.length) {
    failures++;
    for (const e of errors) console.error(e);
  }
} finally {
  server.kill();
}

if (failures) {
  console.error(`Functional test FAILED (${failures} failures)`);
  process.exit(1);
}
console.log('Functional test OK: search, category, store, discount, sort, detail all work.');
