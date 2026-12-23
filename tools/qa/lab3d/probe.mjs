import { chromium } from '../e2e-driver/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const url = process.argv[2] || 'http://127.0.0.1:8765/?lab=01&mode=case&guide=1';
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'lab3d-probe-'));
const context = await chromium.launchPersistentContext(profile, {
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: process.argv.includes('--headless'),
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--window-size=1440,900', '--no-first-run'],
  viewport: { width: 1440, height: 900 },
});
const browser = context;
const page = await context.newPage();
const logs = [];
page.on('console', m => logs.push(`[${m.type()}] ${m.text()}`));
page.on('pageerror', e => logs.push(`[pageerror] ${e.message}\n${e.stack}`));
page.on('requestfailed', r => logs.push(`[requestfailed] ${r.url()} ${r.failure()?.errorText}`));
await page.goto(url, { waitUntil: 'domcontentloaded' });
try {
  await page.waitForFunction(() => window.BenchGame?.ready === true, null, { timeout: 45000 });
  console.log('ready: true');
} catch (e) {
  console.log('ready wait failed:', e.message);
}
const info = await page.evaluate(() => ({
  title: document.title,
  hasGame: !!window.BenchGame,
  adapter: window.BenchGame?.adapter,
  course: window.BenchGame?.course?.id,
  guideStep: window.BenchGame?.guide?.step?.id,
  boot: document.getElementById('boot')?.textContent,
  error: document.getElementById('error')?.textContent,
}));
console.log(JSON.stringify(info, null, 2));
await page.screenshot({ path: path.join(process.cwd(), 'tools/qa/lab3d/probe.png') });
console.log(logs.slice(0, 40).join('\n'));
await browser.close();
try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}