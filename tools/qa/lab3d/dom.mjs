import { chromium } from '../e2e-driver/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const lab = process.argv[2] || '01';
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'lab3d-dom-'));
const context = await chromium.launchPersistentContext(profile, {
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: false,
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--window-size=1440,900', '--no-first-run'],
  viewport: { width: 1440, height: 900 },
});
const page = context.pages()[0] || await context.newPage();
await page.goto(`http://127.0.0.1:8765/?lab=${lab}&mode=case&guide=1`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.BenchGame?.ready === true, null, { timeout: 45000 });
const html = await page.evaluate(() => ({
  guide: document.querySelector('.lab-guide')?.outerHTML.slice(0, 6000),
  dialogs: [...document.querySelectorAll('dialog')].map(d => ({ id: d.id, cls: d.className, open: d.open, html: d.outerHTML.slice(0, 1200) })),
  bodyChildren: [...document.body.children].map(e => e.tagName + '#' + e.id + '.' + e.className),
}));
console.log(JSON.stringify(html, null, 1).slice(0, 14000));
await page.screenshot({ path: `tools/qa/lab3d/dom-${lab}.png` });
await context.close();
fs.rmSync(profile, { recursive: true, force: true });