/**
 * run-e2e.mjs — lab-next 云端 E2E 验收 runner（Lane 7 qa 提供，MainAgent 在云主机执行）。
 *
 * 覆盖：
 *  - 五课直达 smoke：`?lab=01/02/05/08/09`，等 ready（`window.__lab` 或可选 `window.__lab.ready`），
 *    记录顶栏/步骤/画布/就绪耗时，逐课截图。
 *  - 芯片全流程 CHIP-01…12：查看 → 夹持 → 对准入座 → 反插反馈 → Esc 恢复 → 未压紧 → 压紧 → 拔出 → 换片。
 *  - 02 静态工作点：若仪表读数已暴露，断言 VCE = Vc − Ve ∈ [5.5, 6.5] V；未暴露则记「待联调」，不编造。
 *
 * 运行前提（云主机 2 核 4G Linux，Node 22、Playwright 1.66、chromium）：
 *   1. 已 `npm ci`（根 + apps/lab-next）并 `npm run build` 产出 dist；
 *   2. 本脚本由仓库根执行：`node apps/lab-next/tests/e2e/run-e2e.mjs --server preview`。
 *
 * 产物：`docs/deepseek/qa/cloud-runs/<YYYY-MM-DD>/`（result.json、shots/、console 汇总）。
 * 本地 Windows 不跑本脚本（见 RESOURCE_POLICY.md）。
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..', '..', '..');
const labNext = path.join(repoRoot, 'apps', 'lab-next');
const runDate = process.env.RUN_DATE || new Date().toISOString().slice(0, 10);
const outDir = path.join(repoRoot, 'docs', 'deepseek', 'qa', 'cloud-runs', runDate);
const shotDir = path.join(outDir, 'shots');
mkdirSync(shotDir, { recursive: true });

const PORT = Number(process.env.E2E_PORT || 4186);
const BASE = `http://127.0.0.1:${PORT}`;
const SERVER = process.argv.includes('--server')
  ? process.argv[process.argv.indexOf('--server') + 1]
  : 'preview';
const COURSES = ['01', '02', '05', '08', '09'];

const result = {
  startedAt: new Date().toISOString(),
  environment: { node: process.version, port: PORT, server: SERVER, headless: true, date: runDate },
  server: null,
  smoke: [],
  chipFlow: [],
  uceCheck: null,
  console: [],
  pageErrors: [],
  requestFailed: [],
  badResponses: [],
  errors: [],
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const httpGet = (url) => new Promise((res, rej) => {
  const q = http.get(url, (r) => { r.resume(); res({ status: r.statusCode }); });
  q.on('error', rej);
  q.setTimeout(8000, () => q.destroy(new Error('timeout')));
});

async function waitServerUp() {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    try { if ((await httpGet(BASE)).status === 200) return; } catch { /* retry */ }
    await wait(500);
  }
  throw new Error('dev/preview server 未在 30s 内就绪');
}

// ---- 起服务（preview 优先；dist 缺失时回退 dev） ----
const viteBin = path.join(labNext, 'node_modules', 'vite', 'bin', 'vite.js');
let devProc = null;
try {
  const args = [viteBin, '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'];
  if (SERVER === 'preview') args.push('preview');
  devProc = spawn(process.execPath, args, { cwd: labNext, stdio: ['ignore', 'pipe', 'pipe'] });
  const devFd = (d) => appendFileSync(path.join(outDir, 'server.log'), d);
  devProc.stdout.on('data', devFd);
  devProc.stderr.on('data', devFd);
  await waitServerUp();
  result.server = { up: true, port: PORT, mode: SERVER };
} catch (err) {
  result.server = { up: false, error: String(err) };
  writeFileSync(path.join(outDir, 'result.json'), JSON.stringify(result, null, 2));
  process.exit(1);
}

// ---- 浏览器（playwright 优先，回退 playwright-core） ----
let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  ({ chromium } = await import('playwright-core'));
}

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=swiftshader', '--disable-gpu', '--disable-dev-shm-usage'],
});
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
const page = await context.newPage();

page.on('console', (m) => result.console.push({ type: m.type(), text: m.text() }));
page.on('pageerror', (e) => result.pageErrors.push(String(e)));
page.on('requestfailed', (r) => result.requestFailed.push({ url: r.url(), failure: r.failure()?.errorText ?? 'unknown' }));
page.on('response', (r) => { if (r.status() >= 400) result.badResponses.push({ url: r.url(), status: r.status() }); });

/** 等应用就绪：__lab 存在；若暴露 ready 标志则等其为 true。返回就绪耗时 ms（超时记 timeout）。 */
async function waitReady(timeoutMs = 12000) {
  const t0 = Date.now();
  const deadline = t0 + timeoutMs;
  let ready = false;
  while (Date.now() < deadline) {
    ready = await page.evaluate(() => {
      const lab = window.__lab;
      if (!lab) return false;
      return typeof lab.ready === 'boolean' ? lab.ready : true;
    });
    if (ready) break;
    await wait(250);
  }
  return ready ? Date.now() - t0 : 'timeout';
}

async function readState() {
  return page.evaluate(() => {
    const txt = (sel) => document.querySelector(sel)?.textContent?.trim() ?? null;
    const cards = [...document.querySelectorAll('.course-card')].map((c) => ({
      id: c.dataset.course,
      title: c.querySelector('.course-card__title')?.textContent?.trim() ?? null,
    }));
    const canvas = document.querySelector('#lab-canvas canvas');
    return {
      topbar: txt('#shell-course-label'),
      status: txt('#shell-status'),
      hint: txt('.chip-hint__feedback'),
      hintButtons: [...document.querySelectorAll('.chip-hint__actions button')].map((b) => b.textContent?.trim()),
      timeline: [...document.querySelectorAll('.guide-step')].map((s) => s.querySelector('.guide-step__title')?.textContent?.trim() ?? s.textContent?.trim()),
      cards,
      canvas: canvas ? { w: canvas.width, h: canvas.height } : null,
      hasLab: Boolean(window.__lab),
      ready: window.__lab?.ready ?? null,
    };
  });
}

async function shot(name) {
  await page.screenshot({ path: path.join(shotDir, name), fullPage: false });
}

// ---- 五课直达 smoke ----
for (const id of COURSES) {
  const t0 = Date.now();
  try {
    await page.goto(`${BASE}/?lab=${id}`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await waitReady();
    const state = await readState();
    state.courseId = id;
    state.readyMs = Date.now() - t0;
    result.smoke.push(state);
    await shot(`course-${id}.png`);
  } catch (err) {
    result.smoke.push({ courseId: id, error: String(err), readyMs: Date.now() - t0 });
  }
}

// ---- 02 静态工作点 UCE 校验（读数已暴露才断言） ----
try {
  await page.goto(`${BASE}/?lab=02`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await waitReady();
  const readings = await page.evaluate(() => {
    const app = window.__lab?.app;
    return app?.hudReadings ? JSON.parse(JSON.stringify(app.hudReadings)) : null;
  });
  result.uceCheck = { readings, verdict: 'pending', note: '待联调：读数未挂到 hudReadings 时不判定' };
  if (readings) {
    const vc = readings.Vc ?? readings.vc ?? readings.q_C;
    const ve = readings.Ve ?? readings.ve ?? readings.q_E;
    const vb = readings.Vb ?? readings.vb ?? readings.q_B;
    if (Number.isFinite(vc) && Number.isFinite(ve)) {
      const uce = vc - ve;
      const vbe = Number.isFinite(vb) ? vb - ve : null;
      const ok = uce >= 5.5 && uce <= 6.5 && (vbe === null || (vbe >= 0.55 && vbe <= 0.75));
      result.uceCheck = { readings: { Vc: vc, Ve: ve, Vb: vb, VCE: uce, VBE: vbe }, verdict: ok ? 'pass' : 'fail', note: 'VCE=Vc−Ve ∈ [5.5,6.5]；VBE ∈ [0.55,0.75]' };
    }
  }
  await shot('course-02-uce.png');
} catch (err) {
  result.uceCheck = { verdict: 'error', error: String(err) };
}

// ---- 芯片全流程（08，µA741 / UQ） ----
try {
  await page.goto(`${BASE}/?lab=08`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await waitReady();

  const step = async (label, action, shotName) => {
    if (action) await action();
    await wait(450);
    const state = await readState();
    const entry = { label, hint: state.hint, hintButtons: state.hintButtons, status: state.status };
    result.chipFlow.push(entry);
    if (shotName) await shot(shotName);
    return entry;
  };

  await step('CHIP-01 查看丝印/缺口/1 脚圆点', async () => {
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('.chip-hint__actions button')].find((b) => b.textContent?.includes('查看'));
      if (btn) btn.click(); else window.__lab?.app?.chips?.onChip('uA741');
    });
  }, 'chip-01-inspect.png');

  await step('CHIP-02 IC 夹夹持', async () => {
    await page.evaluate(() => window.__lab?.app?.chips?.clamp());
  }, 'chip-02-clamp.png');

  await step('CHIP-03 对准 DIP-8 缺口方向', async () => {
    await page.evaluate(() => { const c = window.__lab?.app?.chips; if (c) { c.rotationDeg = 0; c.seat(); } });
  }, 'chip-03-align.png');

  await step('CHIP-04 入座压紧', async () => {
    await page.evaluate(() => window.__lab?.app?.chips?.pressDown());
  }, 'chip-04-seated.png');

  await step('CHIP-05 插反反馈 + 电气后果', async () => {
    await page.evaluate(() => { const c = window.__lab?.app?.chips; if (c) { c.rotationDeg = 180; c.seat(); } });
  }, 'chip-05-reversed.png');

  await step('CHIP-06 插偏反馈', async () => {
    await page.evaluate(() => { const c = window.__lab?.app?.chips; if (c) { c.rotationDeg = 45; c.seat(); } });
  }, 'chip-06-misaligned.png');

  await step('CHIP-07 未压紧反馈', async () => {
    await page.evaluate(() => { const c = window.__lab?.app?.chips; if (c) { c.rotationDeg = 0; c.seat(); } });
  }, 'chip-07-loose.png');

  await step('CHIP-08 拔出 / 空座', async () => {
    await page.evaluate(() => window.__lab?.app?.chips?.eject());
  }, 'chip-08-eject.png');

  await step('CHIP-09 换芯片', async () => {
    await page.evaluate(() => window.__lab?.app?.chips?.swap());
  }, 'chip-09-swap.png');

  await step('CHIP-10 Esc 取消恢复', async () => { await page.keyboard.press('Escape'); }, 'chip-10-escape.png');

  await step('CHIP-11 空座状态保持', async () => { /* 读持久态 */ }, 'chip-11-empty.png');
  await step('CHIP-12 复位后可重新开始', async () => {
    await page.evaluate(() => window.__lab?.app?.chips?.onChip('uA741'));
  }, 'chip-12-restart.png');
} catch (err) {
  result.errors.push(`芯片流程失败: ${String(err)}`);
}

try { await browser.close(); } catch { /* 浏览器可能已崩溃 */ }
try { if (devProc) devProc.kill('SIGTERM'); } catch { /* noop */ }

result.finishedAt = new Date().toISOString();
writeFileSync(path.join(outDir, 'result.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify({
  smoke: result.smoke.length,
  chipSteps: result.chipFlow.length,
  uce: result.uceCheck?.verdict,
  pageErrors: result.pageErrors.length,
  errors: result.errors.length,
  outDir,
}, null, 2));
