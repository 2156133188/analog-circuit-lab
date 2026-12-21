/** 诊断探针：定位 pageerror 来源、检查 chips 控制器与托盘芯片 ID。 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..', '..');
const labNext = join(repoRoot, 'apps', 'lab-next');
const outDir = join(repoRoot, 'docs', 'deepseek', 'qa', 'walkthrough');
mkdirSync(outDir, { recursive: true });
const PORT = 4185;
const BASE = `http://127.0.0.1:${PORT}`;
const report = { scripts: [], responses: [], lab: null, pageErrors: [], console: [] };

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const get = (url) => new Promise((res, rej) => { const q = http.get(url, (r) => { r.resume(); res({ status: r.statusCode, ct: r.headers['content-type'] }); }); q.on('error', rej); q.setTimeout(8000, () => q.destroy(new Error('t'))); });

const viteBin = join(labNext, 'node_modules', 'vite', 'bin', 'vite.js');
const devProc = spawn(process.execPath, [viteBin, '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { cwd: labNext, stdio: ['ignore', 'pipe', 'pipe'] });
devProc.stdout.on('data', (d) => appendFileSync(join(outDir, 'probe-dev.log'), d));
devProc.stderr.on('data', (d) => appendFileSync(join(outDir, 'probe-dev.log'), d));

for (let i = 0; i < 30; i++) { try { if ((await get(BASE)).status === 200) break; } catch {} await wait(500); }

const { chromium } = await import('playwright-core');
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-gl=swiftshader', '--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });

page.on('response', (r) => {
  const u = r.url();
  if (/\.(js|mjs|ts|css|glb|json)(\?|$)/.test(u)) report.responses.push({ status: r.status(), ct: r.headers()['content-type'], url: u.replace(BASE, '') });
});
page.on('pageerror', (e) => report.pageErrors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') report.console.push({ type: m.type(), text: m.text().slice(0, 300) }); });

await page.goto(`${BASE}/?lab=08`, { waitUntil: 'domcontentloaded' });
await wait(9000);

report.scripts = await page.evaluate(() =>
  performance.getEntriesByType('resource').map((e) => ({ name: e.name.replace(location.origin, ''), type: e.initiatorType }))
);

report.lab = await page.evaluate(() => {
  const lab = window.__lab;
  if (!lab) return { hasLab: false };
  const app = lab.app;
  const chips = app?.chips;
  return {
    hasLab: true,
    labKeys: Object.keys(lab),
    appKeys: app ? Object.keys(app) : null,
    hasChips: Boolean(chips),
    trayIds: chips?.tray?.map((t) => t.spec.id),
    held: chips?.held ? { id: chips.held.spec.id, phase: chips.held.phase } : null,
    chipState: chips ? JSON.stringify(window.__lab?.shell ? null : null) : null,
  };
});

await page.screenshot({ path: join(outDir, 'shots', 'probe-08.png') });
await browser.close();
devProc.kill('SIGTERM');
writeFileSync(join(outDir, 'probe.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ scripts: report.scripts.length, responses: report.responses.length, pageErrors: report.pageErrors.length, lab: report.lab }, null, 2));
