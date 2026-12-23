import { chromium } from '../e2e-driver/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const lab = process.argv[2] || '01';
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'lab3d-dom2-'));
const context = await chromium.launchPersistentContext(profile, {
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: false,
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--window-size=1440,900', '--no-first-run'],
  viewport: { width: 1440, height: 900 },
});
const page = context.pages()[0] || await context.newPage();
await page.goto(`http://127.0.0.1:8765/?lab=${lab}&mode=case&guide=1`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.BenchGame?.ready === true, null, { timeout: 45000 });
const out = await page.evaluate(() => {
  const g = document.querySelector('.lab-guide').cloneNode(true);
  g.querySelectorAll('ol.guide-timeline li').forEach((li, i) => { if (i > 2) li.remove(); });
  return g.outerHTML;
});
console.log(out);