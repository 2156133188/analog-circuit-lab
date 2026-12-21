/**
 * run-e2e.mjs — lab-next 云端 E2E 验收 runner（Lane 7 qa 提供，MainAgent 在云主机执行）。
 *
 * 覆盖：
 *  - 五课直达 smoke：`?lab=01/02/05/08/09`，轮询等 `window.__lab.ready === true` 且场景加载完成
 *    （`labLoaded !== false`，缺省视为已加载）；记录顶栏/步骤/画布/就绪耗时，逐课截图。
 *  - 02 静态工作点 UCE 真值判定：轮询 simOutput/hudReadings 非空（15s），读 `nodeVoltages.B/C/E`
 *    （兼容 `KIT.B/KIT.C/KIT.E`、`q_B/q_C/q_E`），断言 VCE = C − E ∈ [5.5, 6.5]、VBE = B − E ∈ [0.55, 0.75]；
 *    缺键或未上电（powered===false）记 fail 并列明缺键与现有键，不再 pending。
 *  - 芯片全流程 CHIP-01…12：探针读 `window.__lab.chip`（seatId/chipId/phase/state/rotationDeg/held），
 *    按真实状态机点击提示条按钮（查看 / IC 夹夹持 / 入座 / 压紧 / 拔出芯片 / 更换芯片 / 取消 / Esc）；
 *    按钮严格匹配：找不到即记失败并写明期望文案与当前按钮列表，不静默继续。反插/插偏经 QA 钩子
 *    `app.setRotationDeg(deg)`（SceneApp 转发到 ChipController）后置位，轮询 rotationDeg 到位再入座，
 *    断言 `reversed`/`misaligned` 与回显码；钩子缺失直接记失败，禁止回写快照 rotationDeg。
 *
 * 断言纪律：每步失败计入 `result.json` 的 `failures` 与该步骤 `ok=false`；停在「加载中」不得记通过。
 * 产物：`docs/deepseek/qa/cloud-runs/<YYYY-MM-DD>/`（result.json、shots/、server.log）。
 * 本地 Windows 不跑本脚本（见 RESOURCE_POLICY.md）。
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
// 四级回溯：tests/e2e → tests → lab-next → apps → 仓库根
const repoRoot = path.resolve(here, '..', '..', '..', '..');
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
const READY_TIMEOUT_MS = Number(process.env.E2E_READY_TIMEOUT || 90000);
const STEP_TIMEOUT_MS = Number(process.env.E2E_STEP_TIMEOUT || 2500);

const result = {
  startedAt: new Date().toISOString(),
  environment: { node: process.version, port: PORT, server: SERVER, headless: true, date: runDate },
  server: null,
  smoke: [],
  uceCheck: null,
  chipFlow: [],
  console: [],
  pageErrors: [],
  requestFailed: [],
  badResponses: [],
  navigatedAborted: [],
  failures: [],
};

const recordFailure = (suite, step, message, actual) => {
  const entry = { suite, step, message, actual: actual ?? null, at: new Date().toISOString() };
  result.failures.push(entry);
  return entry;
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

const launchOpts = {
  headless: true,
  args: ['--use-gl=swiftshader', '--disable-gpu', '--disable-dev-shm-usage'],
};
if (process.env.PLAYWRIGHT_CHROMIUM_PATH) launchOpts.executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;
const browser = await chromium.launch(launchOpts);
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
const page = await context.newPage();

let navigationSeq = 0;
page.on('console', (m) => result.console.push({ type: m.type(), text: m.text() }));
page.on('pageerror', (e) => result.pageErrors.push(String(e)));
page.on('framenavigated', () => { navigationSeq += 1; });
page.on('requestfailed', (r) => {
  const errText = r.failure()?.errorText ?? 'unknown';
  const aborted = /ERR_ABORTED/i.test(errText);
  const entry = { url: r.url(), failure: errText, aborted, navigationSeq };
  if (aborted) result.navigatedAborted.push(entry);
  else result.requestFailed.push(entry); // 非导航取消的失败必须计入失败
});
page.on('response', (r) => {
  if (r.status() >= 400) {
    result.badResponses.push({ url: r.url(), status: r.status(), type: r.request().resourceType() });
  }
});

/** 等应用就绪：__lab 存在；ready===true 且场景加载未被标记为未完成。轮询 phase，不做固定长延时。 */
async function waitReady(timeoutMs = READY_TIMEOUT_MS) {
  const t0 = Date.now();
  const deadline = t0 + timeoutMs;
  let snapshot = { ready: false, phase: null, labLoaded: false, hasChips: false };
  while (Date.now() < deadline) {
    snapshot = await page.evaluate(() => {
      const lab = window.__lab;
      if (!lab) return { ready: false, phase: 'no-lab', labLoaded: false, hasChips: false };
      return {
        ready: lab.ready === true,
        phase: lab.phase ?? null,
        labLoaded: lab.labLoaded !== false,
        hasChips: Array.isArray(lab.chips) ? lab.chips.length > 0 : lab.chips === true,
      };
    });
    if (snapshot.ready && snapshot.labLoaded) break;
    await wait(250);
  }
  return { ...snapshot, readyMs: Date.now() - t0, timedOut: !(snapshot.ready && snapshot.labLoaded) };
}

async function readSmokeState() {
  return page.evaluate(() => {
    const txt = (sel) => document.querySelector(sel)?.textContent?.trim() ?? null;
    const cards = [...document.querySelectorAll('.course-card')].map((c) => ({
      id: c.dataset.course,
      title: c.querySelector('.course-card__title')?.textContent?.trim() ?? null,
    }));
    const canvas = document.querySelector('#lab-canvas canvas');
    const lab = window.__lab;
    return {
      topbar: txt('#shell-course-label'),
      status: txt('#shell-status'),
      hint: txt('.chip-hint__feedback-text'),
      cards,
      canvas: canvas ? { w: canvas.width, h: canvas.height } : null,
      hasLab: Boolean(lab),
      ready: lab?.ready ?? null,
      phase: lab?.phase ?? null,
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
    const ready = await waitReady();
    const state = await readSmokeState();
    state.courseId = id;
    state.readyMs = Date.now() - t0;
    state.readyTimedOut = ready.timedOut;
    if (ready.timedOut) {
      recordFailure('smoke', `course-${id}`, '等待 ready/场景加载超时（可能停在 lab.glb 加载中）', ready);
    }
    result.smoke.push(state);
    await shot(`course-${id}.png`);
  } catch (err) {
    result.smoke.push({ courseId: id, error: String(err), readyMs: Date.now() - t0 });
    recordFailure('smoke', `course-${id}`, '直达抛错', String(err));
  }
}

// ---- 02 静态工作点 UCE 真值判定（读数必须暴露，否则 fail） ----
try {
  await page.goto(`${BASE}/?lab=02`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await waitReady();

  // 轮询 simOutput / hudReadings 非空（进入课程后默认应已求解上电；读数未就绪则等待若干秒）
  const uceDeadline = Date.now() + 15000;
  let readings = null;
  while (Date.now() < uceDeadline) {
    readings = await page.evaluate(() => {
      const lab = window.__lab;
      const nv = lab?.hudReadings?.nodeVoltages ?? lab?.simOutput?.nodeVoltages ?? lab?.app?.hudReadings?.nodeVoltages ?? null;
      const powered = lab?.hudReadings?.powered ?? lab?.simOutput?.powered ?? null;
      if (!nv) return { nv: null, powered, keys: [] };
      const pick = (names) => names.map((n) => nv[n]).find((v) => typeof v === 'number');
      return {
        nv: {
          B: pick(['B', 'KIT.B', 'KIT/B', 'q_B']),
          C: pick(['C', 'KIT.C', 'KIT/C', 'q_C']),
          E: pick(['E', 'KIT.E', 'KIT/E', 'q_E']),
        },
        powered,
        keys: Object.keys(nv),
        raw: nv,
      };
    });
    const nv = readings.nv;
    if (nv && ['B', 'C', 'E'].every((k) => typeof nv[k] === 'number')) break;
    await wait(500);
  }

  const uce = { readings, verdict: 'fail', failures: [], note: '' };
  const missing = [];
  if (!readings || !readings.nv) missing.push('hudReadings.nodeVoltages / simOutput');
  else {
    for (const k of ['B', 'C', 'E']) {
      if (typeof readings.nv[k] !== 'number') missing.push(k);
    }
  }
  if (readings && readings.powered === false) {
    uce.failures.push('02 未上电（psuOn/powered=false）');
    recordFailure('uceCheck', 'lab-02', '02 未上电（psuOn/powered=false）', readings);
  }
  if (missing.length) {
    uce.note = `未暴露 02 电极读数：缺键 ${missing.join('、')}（nodeVoltages 现有键：${(readings?.keys ?? []).join(', ') || '无'}；不得判通过）`;
    uce.failures.push(uce.note);
    recordFailure('uceCheck', 'lab-02', uce.note, readings);
  } else {
    const { B, C, E } = readings.nv;
    const VCE = C - E;
    const VBE = B - E;
    const okUce = VCE >= 5.5 && VCE <= 6.5;
    const okVbe = VBE >= 0.55 && VBE <= 0.75;
    uce.readings = { B, C, E, VCE, VBE, powered: readings.powered, keys: readings.keys };
    if (!okUce) {
      const msg = `VCE=C−E=${VCE.toFixed(3)}V 不在 [5.5,6.5]`;
      uce.failures.push(msg); recordFailure('uceCheck', 'lab-02', msg, uce.readings);
    }
    if (!okVbe) {
      const msg = `VBE=B−E=${VBE.toFixed(3)}V 不在 [0.55,0.75]`;
      uce.failures.push(msg); recordFailure('uceCheck', 'lab-02', msg, uce.readings);
    }
    uce.verdict = okUce && okVbe ? 'pass' : 'fail';
    uce.note = 'VCE=C−E ∈ [5.5,6.5]；VBE=B−E ∈ [0.55,0.75]';
  }
  result.uceCheck = uce;
  await shot('course-02-uce.png');
} catch (err) {
  result.uceCheck = { verdict: 'error', error: String(err), failures: [String(err)] };
  recordFailure('uceCheck', 'lab-02', 'UCE 校验抛错', String(err));
}

// ---- 芯片全流程（08，µA741 / UQ） ----
// 真实状态机（chip-hint.ts PHASE_ACTIONS）：
//   tray  → 查看芯片
//   inspect → IC 夹夹持 / 取消
//   clamped → 对准芯座 / 取消（clamp() 会直接进入 aligning，clamped 为瞬时中间态）
//   aligning → 入座 / 取消
//   seated → 压紧 / 拔出芯片 / 更换芯片 / 放回托盘
//   loose → 重新压紧 / 拔出芯片
//   misaligned → 重新对准 / 拔出芯片
//   reversed → 旋转 180° 重对齐 / 拔出芯片
//   empty → 从托盘取芯片
async function readChipState() {
  return page.evaluate(() => {
    const lab = window.__lab;
    const probe = lab?.chip ?? null;                    // v0.5 ChipProbe
    const app = lab?.app ?? null;                       // SceneApp（QA 钩子转发入口）
    const status = lab?.hudReadings?.chipStatus ?? lab?.simOutput?.chipStatus ?? app?.chipStatus ?? null;
    const hint = document.querySelector('.chip-hint__feedback-text')?.textContent?.trim() ?? null;
    const buttons = [...document.querySelectorAll('.chip-hint__actions button')].map((b) => b.textContent?.trim());
    return {
      phase: probe?.phase ?? null,
      state: probe?.state ?? null,
      rotationDeg: probe?.rotationDeg ?? null,
      chipId: probe?.chipId ?? null,
      held: probe?.held ?? null,
      chipStatus: status,
      hint,
      buttons,
      // probe.hasController 由 Lane 3 在 snapshot() 补齐；缺省退化为探针/句柄存在性
      hasController: probe?.hasController ?? Boolean(app || probe),
    };
  });
}

/** 严格模式：找不到按钮返回 false 并记失败（写明期望文案 + 当前 hint/按钮列表），不静默继续。 */
async function clickHintButton(label) {
  const res = await page.evaluate((name) => {
    const buttons = [...document.querySelectorAll('.chip-hint__actions button')]
      .map((b) => ({ text: (b.textContent ?? '').trim(), el: b }));
    const hint = document.querySelector('.chip-hint__feedback-text')?.textContent?.trim() ?? null;
    const btn = buttons.find((b) => b.text.includes(name));
    if (!btn) return { ok: false, hint, buttons: buttons.map((b) => b.text), expected: name };
    btn.el.click();
    return { ok: true, hint, buttons: buttons.map((b) => b.text), expected: name };
  }, label);
  if (!res.ok) {
    const msg = `提示条未找到按钮「${label}」；当前 hint=${res.hint ?? '无'}；现有按钮=${(res.buttons ?? []).join(' / ') || '无'}`;
    recordFailure('chipFlow', label, msg, res);
  }
  return res.ok;
}

/**
 * 调 QA 钩子 SceneApp.setRotationDeg(deg)（Lane 3 转发到 ChipController）。
 * 钩子不存在直接记失败——禁止静默回写快照 rotationDeg（无效）。调用后轮询探针
 * rotationDeg 等于目标值（±1°）再继续入座。
 */
async function applyRotation(deg, label) {
  const res = await page.evaluate((d) => {
    const lab = window.__lab;
    if (!lab || typeof lab.app?.setRotationDeg !== 'function') {
      return { ok: false, reason: 'lab.app.setRotationDeg 未暴露（SceneApp 转发钩子缺失）' };
    }
    lab.app.setRotationDeg(d);
    return { ok: true };
  }, deg);
  if (!res.ok) {
    recordFailure('chipFlow', label, res.reason, { deg });
    return false;
  }
  const deadline = Date.now() + STEP_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const st = await readChipState();
    if (typeof st.rotationDeg === 'number' && Math.abs(st.rotationDeg - deg) <= 1) return true;
    await wait(120);
  }
  const stale = await readChipState();
  recordFailure('chipFlow', label, `旋转角未到 ${deg}°：探针 rotationDeg=${stale.rotationDeg}`, stale);
  return false;
}

async function chipStep(label, shotName, action, assertions = {}) {
  const entry = { step: label, ok: true, failures: [], state: null };
  try {
    if (action) await action();
    // 轮询阶段/状态到位（上限 STEP_TIMEOUT_MS），而非固定等待
    const deadline = Date.now() + STEP_TIMEOUT_MS;
    let st = await readChipState();
    while (Date.now() < deadline) {
      st = await readChipState();
      const phaseOk = !assertions.phase || assertions.phase.includes(st.phase);
      const stateOk = !assertions.state || assertions.state.includes(st.state);
      if (phaseOk && stateOk) break;
      await wait(150);
    }
    entry.state = st;

    if (!st.hasController) {
      const msg = '芯片控制器未暴露（__lab.chip / __lab.app 为空）';
      entry.ok = false; entry.failures.push(msg); recordFailure('chipFlow', label, msg, st);
    }
    if (assertions.phase && !assertions.phase.includes(st.phase)) {
      const msg = `阶段不符：期望 ${assertions.phase.join('|')}，实际 ${st.phase}`;
      entry.ok = false; entry.failures.push(msg); recordFailure('chipFlow', label, msg, st);
    }
    if (assertions.state && !assertions.state.includes(st.state)) {
      const msg = `状态不符：期望 ${assertions.state.join('|')}，实际 ${st.state}`;
      entry.ok = false; entry.failures.push(msg); recordFailure('chipFlow', label, msg, st);
    }
    if (assertions.statusCode) {
      const seat = st.chipStatus?.UQ ?? Object.values(st.chipStatus ?? {})[0];
      if (!seat || !assertions.statusCode.includes(seat.code)) {
        const msg = `chipStatus 故障码不符：期望 ${assertions.statusCode.join('|')}，实际 ${seat?.code ?? '无'}`;
        entry.ok = false; entry.failures.push(msg); recordFailure('chipFlow', label, msg, st);
      }
    }
    if (assertions.okTrue && !(st.chipStatus?.UQ ?? Object.values(st.chipStatus ?? {})[0])?.ok) {
      const msg = '压紧后 chipStatus.ok 不为 true';
      entry.ok = false; entry.failures.push(msg); recordFailure('chipFlow', label, msg, st);
    }
    if (typeof assertions.rotationDeg === 'number') {
      if (typeof st.rotationDeg !== 'number' || Math.abs(st.rotationDeg - assertions.rotationDeg) > 1) {
        const msg = `旋转角不符：期望 ${assertions.rotationDeg}°，实际 ${st.rotationDeg ?? '无'}`;
        entry.ok = false; entry.failures.push(msg); recordFailure('chipFlow', label, msg, st);
      }
    }
    if (shotName) await shot(shotName);
  } catch (err) {
    entry.ok = false; entry.failures.push(String(err));
    recordFailure('chipFlow', label, '芯片步骤抛错', String(err));
  }
  result.chipFlow.push(entry);
  return entry;
}

try {
  await page.goto(`${BASE}/?lab=08`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  const ready08 = await waitReady();
  if (ready08.timedOut) recordFailure('chipFlow', 'course-08', '08 等待 ready/场景加载超时', ready08);

  // CHIP-01 查看 · 抬起放大看丝印/缺口/1 脚圆点（tray → inspect）
  await chipStep('CHIP-01 查看丝印/缺口/1 脚圆点', 'chip-01-inspect.png',
    () => clickHintButton('查看芯片'),
    { phase: ['inspect'] });

  // CHIP-02 IC 夹夹持（clamp() 直接进入 aligning，clamped 仅瞬时中间态）
  await chipStep('CHIP-02 IC 夹夹持', 'chip-02-clamp.png',
    () => clickHintButton('IC 夹夹持'),
    { phase: ['clamped', 'aligning'] });

  // CHIP-03 对准阶段断言：setRotationDeg(0) 确认钩子生效，不再点「对准芯座」
  await chipStep('CHIP-03 对准阶段 · 旋转角钩子确认', 'chip-03-align.png',
    async () => { await applyRotation(0, 'CHIP-03 对准阶段'); },
    { phase: ['aligning'], rotationDeg: 0 });

  // CHIP-04 入座（方向正确但未压紧 → loose）
  await chipStep('CHIP-04 入座（未压紧）', 'chip-04-loose.png',
    () => clickHintButton('入座'),
    { state: ['loose'] });

  // CHIP-05 压紧 → seated，chipStatus.ok=true
  await chipStep('CHIP-05 压紧入座', 'chip-05-seated.png',
    () => clickHintButton('压紧'),
    { phase: ['seated'], state: ['seated'], okTrue: true });

  // CHIP-06 拔出 · 空座（seated/tray → empty）
  await chipStep('CHIP-06 拔出 · 空座', 'chip-06-eject.png',
    () => clickHintButton('拔出芯片'),
    { phase: ['tray'], state: ['empty'] });

  // CHIP-07 插反反馈：查看 → 夹持 → 旋转 180° → 入座 → reversed + chip_reversed，随后拔出恢复
  await chipStep('CHIP-07 插反反馈 + 电气后果', 'chip-07-reversed.png',
    async () => {
      if (!(await clickHintButton('查看芯片'))) return;
      if (!(await clickHintButton('IC 夹夹持'))) return;
      if (!(await applyRotation(180, 'CHIP-07 反插'))) return;
      await clickHintButton('入座');
    },
    { state: ['reversed'], statusCode: ['chip_reversed'] });
  await chipStep('CHIP-07b 反插恢复 · 拔出芯片', 'chip-07b-recover.png',
    () => clickHintButton('拔出芯片'),
    { phase: ['tray'], state: ['empty'] });

  // CHIP-08 插偏反馈：查看 → 夹持 → 旋转 60° → 入座 → misaligned + chip_misaligned，再拔出恢复
  await chipStep('CHIP-08 插偏反馈', 'chip-08-misaligned.png',
    async () => {
      if (!(await clickHintButton('查看芯片'))) return;
      if (!(await clickHintButton('IC 夹夹持'))) return;
      if (!(await applyRotation(60, 'CHIP-08 偏位'))) return;
      await clickHintButton('入座');
    },
    { state: ['misaligned'], statusCode: ['chip_misaligned'] });
  await chipStep('CHIP-08b 偏位恢复 · 拔出芯片', 'chip-08b-recover.png',
    () => clickHintButton('拔出芯片'),
    { phase: ['tray'], state: ['empty'] });

  // CHIP-09 未压紧反馈：查看 → 夹持 → 回正 0° → 入座 → loose
  await chipStep('CHIP-09 未压紧反馈', 'chip-09-loose.png',
    async () => {
      if (!(await clickHintButton('查看芯片'))) return;
      if (!(await clickHintButton('IC 夹夹持'))) return;
      if (!(await applyRotation(0, 'CHIP-09 未压紧'))) return;
      await clickHintButton('入座');
    },
    { state: ['loose'] });

  // CHIP-10 压紧 → seated → 更换芯片 → tray/empty（更换芯片仅 seated 态可用）
  await chipStep('CHIP-10 压紧后更换芯片', 'chip-10-swap.png',
    async () => {
      if (!(await clickHintButton('压紧'))) return;
      await clickHintButton('更换芯片');
    },
    { phase: ['tray'], state: ['empty'] });

  // CHIP-11 Esc 取消回稳定态（inspect 内按 Esc → tray）
  await chipStep('CHIP-11 Esc 取消恢复', 'chip-11-escape.png',
    async () => {
      if (!(await clickHintButton('查看芯片'))) return;
      await page.keyboard.press('Escape');
    },
    { phase: ['tray'] });

  // CHIP-12 复位后可重新开始（tray → 查看 → inspect）
  await chipStep('CHIP-12 复位后可重新开始', 'chip-12-restart.png',
    () => clickHintButton('查看芯片'),
    { phase: ['inspect'] });

  // 重进 08：持久态应可读取（seated/empty 等由上一步实际状态决定，此处只校验句柄与状态可读）
  await page.goto(`${BASE}/?lab=08`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await waitReady();
  const persistent = await readChipState();
  if (!persistent.hasController) {
    recordFailure('chipFlow', 'persist-08', '重进 08 后芯片控制器不可读', persistent);
  }
  result.chipFlow.push({ step: 'persist-08 重进持久态', ok: persistent.hasController, failures: persistent.hasController ? [] : ['控制器不可读'], state: persistent });
  await shot('chip-12-persist.png');
} catch (err) {
  result.errors = result.errors ?? [];
  result.errors.push(`芯片流程失败: ${String(err)}`);
  recordFailure('chipFlow', '流程', '芯片流程整体抛错', String(err));
}

try { await browser.close(); } catch { /* 浏览器可能已崩溃 */ }
try { if (devProc) devProc.kill('SIGTERM'); } catch { /* noop */ }

result.finishedAt = new Date().toISOString();
writeFileSync(path.join(outDir, 'result.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify({
  smoke: result.smoke.length,
  chipSteps: result.chipFlow.length,
  chipFailed: result.chipFlow.filter((c) => !c.ok).length,
  uce: result.uceCheck?.verdict,
  pageErrors: result.pageErrors.length,
  requestFailed: result.requestFailed.length,
  badResponses: result.badResponses.length,
  failures: result.failures.length,
  outDir,
}, null, 2));
