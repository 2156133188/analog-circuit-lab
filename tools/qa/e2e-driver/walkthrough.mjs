/**
 * Lane 7 Wave 2 学生视角走查驱动（lab-next）。
 * - 用 playwright-core + 本机 Edge channel（不下载浏览器）；失败退回 CDP 无头 Edge。
 * - 启动 `vite dev`，直链 ?lab=XX 进入每课，采集封面/工位/芯片流程真实状态与截图。
 * 产物：docs/deepseek/qa/walkthrough/result.json + shots/*.png + dev-server.log
 *
 * 用法：node tools/qa/e2e-driver/walkthrough.mjs
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, existsSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..', '..');
const labNext = join(repoRoot, 'apps', 'lab-next');
const outDir = join(repoRoot, 'docs', 'deepseek', 'qa', 'walkthrough');
const shotDir = join(outDir, 'shots');
mkdirSync(shotDir, { recursive: true });

const PORT = 4184;
const BASE = `http://127.0.0.1:${PORT}`;
const COURSES = ['01', '02', '05', '08', '09'];

const result = {
  startedAt: new Date().toISOString(),
  environment: { node: process.version, port: PORT, headless: true },
  devServer: null,
  cover: null,
  courses: [],
  chipFlow: [],
  console: [],
  pageErrors: [],
  requestFailed: [],
  badResponses: [],
  errors: [],
};

function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

function httpGet(url, timeoutMs = 8000) {
  return new Promise((resolveReq, rejectReq) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolveReq({ status: res.statusCode });
    });
    req.on('error', rejectReq);
    req.setTimeout(timeoutMs, () => req.destroy(new Error('timeout')));
  });
}

async function waitServerUp() {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    try {
      const r = await httpGet(BASE);
      if (r.status === 200) return;
    } catch { /* retry */ }
    await wait(500);
  }
  throw new Error('dev server 未在 30s 内就绪');
}

// ---- 启动 dev server ----
const viteBin = join(labNext, 'node_modules', 'vite', 'bin', 'vite.js');
const devLog = join(outDir, 'dev-server.log');
const devFd = (d) => appendFileSync(devLog, d);
let devProc = null;
try {
  devProc = spawn(process.execPath, [viteBin, '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], {
    cwd: labNext,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  devProc.stdout.on('data', devFd);
  devProc.stderr.on('data', devFd);
  await waitServerUp();
  result.devServer = { up: true, port: PORT, log: 'docs/deepseek/qa/walkthrough/dev-server.log' };
} catch (err) {
  result.devServer = { up: false, error: String(err) };
  result.finishedAt = new Date().toISOString();
  writeFileSync(join(outDir, 'result.json'), JSON.stringify(result, null, 2), 'utf8');
  process.exit(1);
}

// ---- 浏览器 ----
let chromium;
try {
  ({ chromium } = await import('playwright-core'));
} catch (err) {
  result.errors.push(`playwright-core 加载失败: ${String(err)}`);
  result.finishedAt = new Date().toISOString();
  writeFileSync(join(outDir, 'result.json'), JSON.stringify(result, null, 2), 'utf8');
  process.exit(1);
}

const edgeCandidates = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

let browser;
let launchMode = 'channel-msedge';
try {
  browser = await chromium.launch({
    channel: 'msedge',
    headless: true,
    args: ['--use-gl=swiftshader', '--disable-gpu', '--disable-dev-shm-usage'],
  });
} catch (errA) {
  launchMode = 'executablePath-edge';
  const exe = edgeCandidates.find(existsSync);
  if (!exe) { result.errors.push(`Edge 可执行文件未找到: ${String(errA)}`); finish(1); }
  browser = await chromium.launch({
    executablePath: exe,
    headless: true,
    args: ['--use-gl=swiftshader', '--disable-gpu', '--disable-dev-shm-usage'],
  });
}
result.environment.browser = `playwright-core / ${launchMode}`;

const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
const page = await context.newPage();

page.on('console', (msg) => {
  result.console.push({ type: msg.type(), text: msg.text() });
});
page.on('pageerror', (err) => result.pageErrors.push(String(err)));
page.on('requestfailed', (req) => {
  result.requestFailed.push({ url: req.url(), failure: req.failure()?.errorText ?? 'unknown' });
});
page.on('response', (res) => {
  if (res.status() >= 400) result.badResponses.push({ url: res.url(), status: res.status() });
});

async function readLabState() {
  return page.evaluate(() => {
    const txt = (sel) => document.querySelector(sel)?.textContent?.trim() ?? null;
    const cards = [...document.querySelectorAll('.course-card')].map((c) => ({
      id: c.dataset.course,
      title: c.querySelector('.course-card__title')?.textContent?.trim() ?? null,
      subtitle: c.querySelector('.course-card__sub')?.textContent?.trim() ?? null,
      insts: [...c.querySelectorAll('.course-card__chip')].map((s) => s.textContent?.trim()),
    }));
    const steps = [...document.querySelectorAll('.guide-step, .chip-hint__step')].map((s) => s.textContent?.trim());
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
    };
  });
}

async function shot(name) {
  await page.screenshot({ path: join(shotDir, name), fullPage: false });
}

// ---- 封面 ----
try {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await wait(1200);
  result.cover = await readLabState();
  await shot('cover.png');
} catch (err) {
  result.errors.push(`封面采集失败: ${String(err)}`);
}

// ---- 五课工位 ----
for (const id of COURSES) {
  try {
    await page.goto(`${BASE}/?lab=${id}`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await wait(1800);
    const state = await readLabState();
    state.courseId = id;
    result.courses.push(state);
    await shot(`course-${id}.png`);
  } catch (err) {
    result.courses.push({ courseId: id, error: String(err) });
  }
}
persist();

// ---- 芯片全流程（08，µA741 / UQ） ----
try {
  await page.goto(`${BASE}/?lab=08`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await wait(1800);

  const step = async (label, action, shotName) => {
    if (action) await action();
    await wait(450);
    const state = await readLabState();
    const entry = { label, hint: state.hint, hintButtons: state.hintButtons, status: state.status };
    result.chipFlow.push(entry);
    if (shotName) await shot(shotName);
    return entry;
  };

  await step('初始（托盘）', null, 'chip-00-tray.png');

  // ① 点击查看（提示条按钮；等价 3D 点选托盘芯片）
  await step('① 查看丝印/缺口', async () => {
    await page.evaluate(() => {
      const btn = [...document.querySelectorAll('.chip-hint__actions button')].find((b) => b.textContent?.includes('查看'));
      if (btn) btn.click(); else window.__lab?.app?.chips?.onChip('uA741');
    });
  }, 'chip-01-inspect.png');

  // ② 芯片夹夹持
  await step('② IC 夹夹持', async () => {
    await page.evaluate(() => window.__lab?.app?.chips?.clamp());
  }, 'chip-02-clamp.png');

  // ③ 反插：旋转 180° 后入座
  await step('③ 反插反馈', async () => {
    await page.evaluate(() => { const c = window.__lab?.app?.chips; if (c) { c.rotationDeg = 180; c.seat(); } });
  }, 'chip-03-reversed.png');

  // Esc 取消恢复
  await step('④ Esc 取消', async () => { await page.keyboard.press('Escape'); }, 'chip-04-cancel.png');

  // 重新查看 → 夹持 → 未压紧（方向 0 但未压紧）
  await step('⑤ 重新查看', async () => {
    await page.evaluate(() => window.__lab?.app?.chips?.onChip('uA741'));
  }, null);
  await step('⑥ 夹持', async () => { await page.evaluate(() => window.__lab?.app?.chips?.clamp()); }, null);
  await step('⑦ 未压紧反馈', async () => {
    await page.evaluate(() => { const c = window.__lab?.app?.chips; if (c) { c.rotationDeg = 0; c.seat(); } });
  }, 'chip-05-loose.png');

  // 压紧入座
  await step('⑧ 压紧入座', async () => { await page.evaluate(() => window.__lab?.app?.chips?.pressDown()); }, 'chip-06-seated.png');

  // 拔出 → 空座
  await step('⑨ 拔出/空座', async () => { await page.evaluate(() => window.__lab?.app?.chips?.eject()); }, 'chip-07-eject.png');

  // 换芯片
  await step('⑩ 更换芯片', async () => { await page.evaluate(() => window.__lab?.app?.chips?.swap()); }, 'chip-08-swap.png');
} catch (err) {
  result.errors.push(`芯片流程失败: ${String(err)}`);
}
persist();

function persist() {
  result.finishedAt = new Date().toISOString();
  writeFileSync(join(outDir, 'result.json'), JSON.stringify(result, null, 2), 'utf8');
}

try {
  await browser.close();
} catch { /* browser 可能已崩溃 */ }
try {
  if (devProc) devProc.kill('SIGTERM');
} catch { /* noop */ }
persist();
console.log(JSON.stringify({ code: devProc ? 0 : 1, errors: result.errors, pageErrors: result.pageErrors.length, chipSteps: result.chipFlow.length }, null, 2));
process.exit(devProc ? 0 : 1);
