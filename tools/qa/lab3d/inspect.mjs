import { chromium } from '../e2e-driver/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const url = process.argv[2] || 'http://127.0.0.1:8765/?lab=01&mode=case&guide=1';
const profile = process.env.LAB_PROFILE || fs.mkdtempSync(path.join(os.tmpdir(), 'lab3d-probe-'));
const context = await chromium.launchPersistentContext(profile, {
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: false,
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--window-size=1440,900', '--no-first-run'],
  viewport: { width: 1440, height: 900 },
});
const page = context.pages()[0] || await context.newPage();
const logs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', e => logs.push(`[pageerror] ${e.message}`));
await page.goto(url, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.BenchGame?.ready === true, null, { timeout: 45000 });
const guideStart = page.locator('.controls-guide-start');
if (await guideStart.isVisible().catch(() => false)) await guideStart.click();
await page.waitForTimeout(300);
const info = await page.evaluate(() => {
  const g = window.BenchGame;
  const ctl = [...(g.devices?.controls?.values() ?? [])].map(c => ({ key: c.key, label: typeof c.label === 'function' ? c.label() : c.label, kind: c.kind }));
  return {
    course: g.course.id, mode: g.course.mode, guided: g.course.guided,
    step: g.guide?.step && { id: g.guide.step.id, title: g.guide.step.title, text: g.guide.step.text, action: g.guide.step.action, phase: g.guide.step.phase, anchor: g.guide.step.anchor, automation: g.guide.step.automation },
    guideButtons: [...document.querySelectorAll('.lab-guide button')].filter(b => b.offsetParent !== null && !b.hidden).map(b => b.textContent.trim()),
    controls: ctl.filter(c => !c.key.startsWith('case:') || true).map(c => c.key + ' | ' + c.label + ' | ' + c.kind),
    targets: g.leads?.targets?.length,
    state: { ...g.state },
  };
});
console.log(JSON.stringify(info, null, 1));
console.log('LOGS', logs.slice(0, 20).join('\n'));
await page.screenshot({ path: path.join(process.cwd(), 'tools/qa/lab3d/probe.png') });
if (!process.env.LAB_PROFILE) { await context.close(); fs.rmSync(profile, { recursive: true, force: true }); }