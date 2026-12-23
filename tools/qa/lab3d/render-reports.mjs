import { chromium } from '../e2e-driver/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const out = 'tools/qa/lab3d/reports';
fs.mkdirSync(out, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'lab3d-render-'));
const context = await chromium.launchPersistentContext(profile, {
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
});
const page = context.pages()[0] || await context.newPage();
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : ['01', '02', '05', '08', '09']) {
  for (const f of ['report-1.svg', 'report-2.svg']) {
    const file = abspath('apps/lab3d/game/assets/course-documents/' + id + '/' + f);
    await page.goto('file:///' + file.replace(/\\/g, '/'));
    await page.evaluate(() => { const s = document.querySelector('svg'); s.setAttribute('width', '1190'); s.setAttribute('height', '1684'); });
    await page.setViewportSize({ width: 1190, height: 1684 });
    await page.screenshot({ path: path.join(out, id + '-' + f.replace('.svg', '.png')) });
    console.log('rendered', id, f);
  }
}
await context.close();
fs.rmSync(profile, { recursive: true, force: true });
function abspath(p) { return path.resolve(p); }