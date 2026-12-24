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
  layout: [],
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

/** 软件渲染（SwiftShader）下整帧渲染循环会占满 GPU 进程：ready 后暂停循环，截图前手动渲染一帧。 */
async function freezeRender() {
  try {
    await page.evaluate(() => {
      const app = window.__lab?.app;
      if (app?.setRenderPaused) app.setRenderPaused(true);
      app?.renderOnce?.();
    });
  } catch {
    /* 页面已崩时忽略，后续断言会给出明确失败 */
  }
}

async function shot(name) {
  // 截图前手动渲染一帧（渲染循环暂停时保留最新画面）；超时放宽到 60s；禁动画/隐藏光标。
  try { await page.evaluate(() => window.__lab?.app?.renderOnce?.()); } catch { /* 忽略 */ }
  await page.screenshot({
    path: path.join(shotDir, name),
    fullPage: false,
    timeout: 60000,
    animations: 'disabled',
    caret: 'hide',
  });
}

// ---- 布局/可读性断言（T5-10）----
// 稳定选择器（Lane 3 挂载 / Lane 4 面板）：
//   topbar   [data-hud-region="topbar"]（#shell-topbar）
//   guide    [data-hud-region="guide"]（#shell-timeline 内 .lab-ui-root）
//   chip     [data-hud-region="chip"]（#shell-hint 内 .lab-ui-root）
//   readouts #hud-readouts / [data-hud-region="readouts"]
//   status   [data-hud-region="status"]（#shell-status，display:none 时跳过重叠）
async function layoutCheck(label, vw, vh) {
  const detail = await page.evaluate(({ vw, vh }) => {
    const out = { ok: true, failures: [], regions: {}, viewport: { vw, vh } };
    const sel = {
      topbar: '[data-hud-region="topbar"], #shell-topbar',
      guide: '[data-hud-region="guide"], #shell-timeline',
      chip: '[data-hud-region="chip"], #shell-hint',
      readouts: '#hud-readouts, [data-hud-region="readouts"]',
      status: '[data-hud-region="status"], #shell-status',
    };
    const parseBg = (bg) => {
      const m = /rgba?\(([^)]+)\)/.exec(bg ?? '');
      if (!m) return null;
      const p = m[1].split(',').map((s) => parseFloat(s.trim()));
      return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
    };
    const R = {};
    for (const [k, s] of Object.entries(sel)) {
      const el = document.querySelector(s);
      const panel = el?.querySelector?.('.lab-ui-root') ?? el ?? null;
      const cs = panel ? getComputedStyle(panel) : null;
      const r = el ? el.getBoundingClientRect() : null;
      const hidden = !el || cs.display === 'none' || !r || r.width === 0 || r.height === 0;
      R[k] = {
        el, panel, r, hidden,
        bg: panel ? parseBg(cs.backgroundColor) : null,
        backdrop: panel ? cs.backdropFilter : null,
      };
      out.regions[k] = r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null;
    }
    const fail = (check, detail) => { out.ok = false; out.failures.push({ check, detail }); };

    // 2) 视口内 + guide/chip 最小尺寸
    for (const k of ['topbar', 'guide', 'chip', 'readouts']) {
      const reg = R[k];
      if (!reg.r) { fail('viewport', `区域 ${k} 缺失`); continue; }
      const r = reg.r;
      if (r.x < 0 || r.y < 0 || r.right > vw + 1 || r.bottom > vh + 1) {
        fail('viewport', `区域 ${k} 越界：x=${r.x} y=${r.y} right=${r.right} bottom=${r.bottom}（vw=${vw} vh=${vh}）`);
      }
    }
    for (const k of ['guide', 'chip']) {
      const reg = R[k];
      if (!reg.r) continue;
      if (reg.r.height < 120) fail('size', `${k} 高度 ${reg.r.height}px < 120`);
      if (reg.r.width < 260) fail('size', `${k} 宽度 ${reg.r.width}px < 260`);
    }

    // 1) 两两不重叠（相交面积 > 4px² 即 fail）
    const overlapArea = (a, b) => {
      if (!a || !b) return 0;
      const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
      const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      return x * y;
    };
    const pairs = [
      ['topbar', 'guide'], ['topbar', 'readouts'], ['guide', 'chip'], ['guide', 'readouts'],
      ['chip', 'readouts'], ['status', 'guide'], ['status', 'chip'], ['status', 'readouts'],
    ];
    for (const [a, b] of pairs) {
      if (R[a].hidden || R[b].hidden) continue;
      const area = overlapArea(R[a].r, R[b].r);
      if (area > 4) fail('overlap', `${a}×${b} 相交面积 ${Math.round(area)}px² > 4`);
    }
    // topbar×chip：chip 顶部必须在 topbar 底部之下（允许不相交）
    if (!R.topbar.hidden && !R.chip.hidden) {
      if (R.chip.r.top < R.topbar.r.bottom - 1) {
        fail('overlap', `chip 顶部 y=${R.chip.r.top} 未在 topbar 底部 y=${R.topbar.r.bottom} 之下`);
      }
    }

    // 3) 底色 alpha / backdrop blur / WCAG 对比度（面板底色叠加到近黑 #0a0f16）
    const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const lum = (bg) => {
      const base = { r: 10, g: 15, b: 22 };
      const r = bg.a * bg.r + (1 - bg.a) * base.r;
      const g = bg.a * bg.g + (1 - bg.a) * base.g;
      const b = bg.a * bg.b + (1 - bg.a) * base.b;
      return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    };
    const contrast = (fg, bg) => {
      const hi = Math.max(lum(bg), lum(fg)), lo = Math.min(lum(bg), lum(fg));
      return (hi + 0.05) / (lo + 0.05);
    };
    const panelCheck = (key, fgSelectors) => {
      const reg = R[key];
      if (!reg.el || !reg.panel) { fail('panel', `${key} 面板根缺失`); return; }
      if (!reg.bg || reg.bg.a < 0.85) {
        fail('panel', `${key} 底色 alpha=${reg.bg ? reg.bg.a : '无'} < 0.85（${getComputedStyle(reg.panel).backgroundColor}，实底不要求 blur）`);
      }
      // 性能守卫：大面积 HUD 面板不得带 backdrop-filter（blur 在 SwiftShader 软件合成下拖慢渲染/截图）。
      const bf = (reg.backdrop ?? '').trim();
      if (bf && bf !== 'none') {
        fail('panel', `${key} 存在大面积 backdrop-filter「${bf}」，软件合成下会拖慢渲染/截图；应为 none + 实底`);
      }
      for (const sel of fgSelectors) {
        const el = reg.panel.querySelector(sel);
        if (!el) { fail('contrast', `${key} 内 ${sel} 缺失`); continue; }
        const color = getComputedStyle(el).color;
        const fg = parseBg(color);
        if (!fg) { fail('contrast', `${key} ${sel} 颜色无法解析：${color}`); continue; }
        const cr = contrast(fg, reg.bg);
        const text = (el.textContent ?? '').trim().slice(0, 24);
        if (cr < 4.5) fail('contrast', `${key} ${sel} 对比度 ${cr.toFixed(2)} < 4.5（color=${color} text="${text}"）`);
      }
    };
    panelCheck('guide', ['.guide-step__title', '.guide-step__why', '.guide-step__observe']);
    panelCheck('chip', ['.chip-hint__feedback']);

    // readouts 面板同样不得带 backdrop-filter（性能守卫，与 guide/chip 同口径）
    const readoutsPanel = R.readouts.panel ?? R.readouts.el;
    if (readoutsPanel) {
      const rbf = (getComputedStyle(readoutsPanel).backdropFilter ?? '').trim();
      if (rbf && rbf !== 'none') {
        fail('panel', `readouts 存在大面积 backdrop-filter「${rbf}」，软件合成下会拖慢渲染/截图；应为 none + 实底`);
      }
    }

    // 3.5) guide 自滚动区：内容超出时 overflowY 必须允许滚动，并能滚到底
    const guidePanel = R.guide.panel;
    if (guidePanel) {
      const guideCs = getComputedStyle(guidePanel);
      const guideScroll = {
        scrollHeight: guidePanel.scrollHeight,
        clientHeight: guidePanel.clientHeight,
        overflowY: guideCs.overflowY,
        maxScrollTop: 0,
        reachedBottom: false,
      };
      if (guidePanel.scrollHeight > guidePanel.clientHeight + 1) {
        if (guideCs.overflowY === 'hidden') {
          fail('scroll', `guide 内容超出 ${guidePanel.scrollHeight - guidePanel.clientHeight}px 但 overflowY=hidden，底部被裁`);
        } else {
          guidePanel.scrollTop = guidePanel.scrollHeight;
          guideScroll.maxScrollTop = guidePanel.scrollTop;
          const expectedTop = guidePanel.scrollHeight - guidePanel.clientHeight;
          guideScroll.reachedBottom = Math.abs(guidePanel.scrollTop - expectedTop) <= 1;
          if (!guideScroll.reachedBottom) {
            fail('scroll', `guide 滚动到底失败：scrollTop=${guidePanel.scrollTop}，预期 ${expectedTop}`);
          }
          guidePanel.scrollTop = 0;
        }
      }
      out.regions.guideScroll = guideScroll;
    }

    // 3.6) 读数卡每行不横向溢出（行内标签/数值 span 分别校验）
    const readoutsEl = R.readouts.panel ?? R.readouts.el;
    if (readoutsEl) {
      const rows = [...readoutsEl.querySelectorAll('div')];
      out.regions.readoutsRows = rows.length;
      rows.forEach((row, idx) => {
        const rowNo = idx + 1;
        const rowText = (row.textContent ?? '').trim().slice(0, 24);
        if (row.scrollWidth > row.clientWidth + 1) {
          fail('readouts', `读数卡第 ${rowNo} 行横向溢出 scrollWidth=${row.scrollWidth} clientWidth=${row.clientWidth}（文本="${rowText}"）`);
        }
        for (const span of row.querySelectorAll('span')) {
          if (span.scrollWidth > span.clientWidth + 1) {
            fail('readouts', `读数卡第 ${rowNo} 行标签/数值溢出（文本="${(span.textContent ?? '').trim().slice(0, 24)}"）`);
          }
        }
      });
    }

    // 4) 按钮不换行/不溢出/不重叠；chip 按钮文字完整在 rect 内；#shell-hint 不横向溢出
    const btnCheck = (key) => {
      const reg = R[key];
      if (!reg.el) return;
      const btns = [...(reg.panel ?? reg.el).querySelectorAll('button')];
      const btnTelemetry = [];
      for (const b of btns) {
        const text = (b.textContent ?? '').trim();
        const bcs = getComputedStyle(b);
        const rect = b.getBoundingClientRect();
        btnTelemetry.push({
          text,
          chars: text.length,
          fontSize: bcs.fontSize,
          whiteSpace: bcs.whiteSpace,
          w: Math.round(rect.width),
          h: Math.round(rect.height),
          scrollW: b.scrollWidth,
          clientW: b.clientWidth,
        });
        if (bcs.whiteSpace !== 'nowrap') fail('button', `${key} 按钮「${text}」未设 nowrap（white-space=${bcs.whiteSpace}），存在换行风险`);
        if (b.scrollWidth > b.clientWidth + 1) fail('button', `${key} 按钮「${text}」横向溢出 scrollWidth=${b.scrollWidth} clientWidth=${b.clientWidth}（${bcs.fontSize} 字号 / ${text.length} 字）`);
        if (b.scrollHeight > b.clientHeight + 2) fail('button', `${key} 按钮「${text}」纵向溢出 scrollHeight=${b.scrollHeight} clientHeight=${b.clientHeight}`);
        if (rect.height < 32) fail('button', `${key} 按钮「${text}」高度 ${rect.height}px < 32`);
      }
      out.regions[`${key}Buttons`] = btnTelemetry;
      for (let i = 0; i < btns.length; i += 1) {
        for (let j = i + 1; j < btns.length; j += 1) {
          const a = btns[i].getBoundingClientRect(), c = btns[j].getBoundingClientRect();
          if (overlapArea(a, c) > 4) fail('button', `${key} 按钮「${(btns[i].textContent ?? '').trim()}」与「${(btns[j].textContent ?? '').trim()}」重叠`);
        }
      }
    };
    btnCheck('guide');
    btnCheck('chip');
    const hint = document.querySelector('#shell-hint');
    if (hint && hint.scrollWidth > hint.clientWidth + 1) {
      fail('button', `#shell-hint 横向溢出 scrollWidth=${hint.scrollWidth} clientWidth=${hint.clientWidth}`);
    }
    return out;
  }, { vw, vh });

  const entry = { label, viewport: { vw, vh }, ok: detail.ok, failures: detail.failures, regions: detail.regions };
  if (!detail.ok) {
    await shot(`layout-${label}-${vw}x${vh}.png`);
    for (const f of detail.failures) recordFailure('layout', label, `${f.check}: ${f.detail}`, detail.regions);
  }
  result.layout.push(entry);
  return entry;
}

// ---- 五课直达 smoke ----
for (const id of COURSES) {
  const t0 = Date.now();
  try {
    await page.goto(`${BASE}/?lab=${id}`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    const ready = await waitReady();
    await freezeRender();
    const state = await readSmokeState();
    state.courseId = id;
    state.readyMs = Date.now() - t0;
    state.readyTimedOut = ready.timedOut;
    if (ready.timedOut) {
      recordFailure('smoke', `course-${id}`, '等待 ready/场景加载超时（可能停在 lab.glb 加载中）', ready);
    }
    result.smoke.push(state);
    await layoutCheck(`course-${id}`, 1600, 1000);
    await shot(`course-${id}.png`);
  } catch (err) {
    result.smoke.push({ courseId: id, error: String(err), readyMs: Date.now() - t0 });
    recordFailure('smoke', `course-${id}`, '直达抛错', String(err));
  }
}

// 视口矩阵补充：1366×768 五课各跑一次 layoutCheck（只做布局断言，不重拍芯片全流程；smoke 主体在 1600×1000）
// 注意：Playwright 的 BrowserContext 没有 setViewportSize，视口必须走 page.setViewportSize；
// 每轮 try/finally 复位 1600×1000，单课失败只记 layout failure，不污染/关闭主上下文，后续 smoke/uce/chipFlow 继续。
for (const id of COURSES) {
  try {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto(`${BASE}/?lab=${id}`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await waitReady();
    await freezeRender();
    await layoutCheck(`course-${id}-1366`, 1366, 768);
  } catch (err) {
    recordFailure('layout', `course-${id}-1366`, '1366×768 布局检查抛错', String(err));
  } finally {
    await page.setViewportSize({ width: 1600, height: 1000 });
  }
}

// ---- 02 静态工作点 UCE 真值判定（读数必须暴露，否则 fail） ----
try {
  await page.goto(`${BASE}/?lab=02`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await waitReady();
  await freezeRender();

  // ---- 三模式入口 + 02 上电（Wave 6：02 默认未上电；顶栏「自动演示」逐步 apply：step1 打开讲义 → step2 合正电源约 1.2s） ----
  const modeProbe = {
    buttons: { guide: false, free: false, auto: false },
    freeHidesTimeline: false,
    guideShowsTimeline: false,
    autoActive: false,
    powered: false,
    label: '',
    waitedMs: 0,
  };
  const clickSel = (sel) => page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return false;
    el.click();
    return true;
  }, sel);
  const hasBtns = await page.evaluate(() => {
    const g = document.querySelector('#btn-mode-guide');
    const f = document.querySelector('#btn-mode-free');
    const a = document.querySelector('#btn-mode-auto');
    return { guide: Boolean(g), free: Boolean(f), auto: Boolean(a) };
  });
  modeProbe.buttons = hasBtns;
  if (!hasBtns.guide || !hasBtns.free || !hasBtns.auto) {
    const miss = Object.entries(hasBtns).filter(([, v]) => !v).map(([k]) => k).join('、');
    const msg = `缺少三模式入口按钮（缺：${miss}；需 #btn-mode-guide / #btn-mode-free / #btn-mode-auto）`;
    recordFailure('uceCheck', 'lab-02-mode', msg, hasBtns);
  } else {
    // 自由模式：收起引导时间线
    await clickSel('#btn-mode-free');
    await wait(200);
    modeProbe.freeHidesTimeline = await page.evaluate(() => {
      const t = document.querySelector('#shell-timeline');
      return Boolean(t && (t.classList.contains('hidden') || getComputedStyle(t).display === 'none'));
    });
    // 引导模式：恢复显示时间线
    await clickSel('#btn-mode-guide');
    await wait(200);
    modeProbe.guideShowsTimeline = await page.evaluate(() => {
      const t = document.querySelector('#shell-timeline');
      return Boolean(t && !t.classList.contains('hidden') && getComputedStyle(t).display !== 'none');
    });
    if (!modeProbe.freeHidesTimeline) recordFailure('uceCheck', 'lab-02-mode', '自由模式未收起引导时间线', modeProbe);
    if (!modeProbe.guideShowsTimeline) recordFailure('uceCheck', 'lab-02-mode', '引导模式未恢复显示引导时间线', modeProbe);
    // 自动演示：逐步 apply
    await clickSel('#btn-mode-auto');
    await wait(200);
    modeProbe.autoActive = await page.evaluate(() => {
      const b = document.querySelector('#btn-mode-auto');
      return Boolean(b && b.classList.contains('is-active')) && document.documentElement.dataset.uiMode === 'auto';
    });
    if (!modeProbe.autoActive) recordFailure('uceCheck', 'lab-02-mode', '点击自动演示后未进入 auto 模式（按钮未高亮或 data-ui-mode≠auto）', modeProbe);
  }

  // 轮询自动演示上电 + B/C/E 读数（留 35s 余量适配 swiftshader）
  const tUce = Date.now();
  const uceDeadline = tUce + 35000;
  let readings = null;
  let poweredSeen = false;
  while (Date.now() < uceDeadline) {
    readings = await page.evaluate(() => {
      const lab = window.__lab;
      const nv = lab?.hudReadings?.nodeVoltages ?? lab?.simOutput?.nodeVoltages ?? lab?.app?.hudReadings?.nodeVoltages ?? null;
      const powered = lab?.hudReadings?.powered ?? lab?.simOutput?.powered ?? null;
      const label = document.querySelector('#shell-demo-label')?.textContent?.trim() ?? '';
      if (!nv) return { nv: null, powered, label, keys: [] };
      const pick = (names) => names.map((n) => nv[n]).find((v) => typeof v === 'number');
      return {
        nv: {
          B: pick(['B', 'KIT.B', 'KIT/B', 'q_B']),
          C: pick(['C', 'KIT.C', 'KIT/C', 'q_C']),
          E: pick(['E', 'KIT.E', 'KIT/E', 'q_E']),
        },
        powered,
        label,
        keys: Object.keys(nv),
        raw: nv,
      };
    });
    if (readings.powered === true) poweredSeen = true;
    const nv = readings.nv;
    if (poweredSeen && nv && ['B', 'C', 'E'].every((k) => typeof nv[k] === 'number')) break;
    await wait(500);
  }
  modeProbe.waitedMs = Date.now() - tUce;
  modeProbe.powered = readings?.powered === true;
  modeProbe.label = readings?.label ?? '';
  if (!modeProbe.powered) {
    recordFailure('uceCheck', 'lab-02', '02 自动演示后仍未上电（hudReadings.powered≠true）或读数超时', { modeProbe, readings });
  }
  // 停止自动演示（回到引导，避免后续断言期间台面继续被改）
  await clickSel('#btn-mode-guide');

  const uce = { readings, verdict: 'fail', failures: [], note: '', mode: modeProbe };
  const missing = [];
  if (!readings || !readings.nv) missing.push('hudReadings.nodeVoltages / simOutput');
  else {
    for (const k of ['B', 'C', 'E']) {
      if (typeof readings.nv[k] !== 'number') missing.push(k);
    }
  }
  if (readings && readings.powered !== true) {
    uce.failures.push('02 未上电（hudReadings.powered≠true）');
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
    // 轮询阶段/状态/仿真 chipStatus 到位（上限 STEP_TIMEOUT_MS），而非固定等待
    // 注意：压紧/入座后 chipStatus 由异步 solve 回写（debounce 220ms + worker），必须一起轮询，否则会读到上一帧。
    const statusEntry = (s) => s.chipStatus?.UQ ?? Object.values(s.chipStatus ?? {})[0] ?? null;
    const deadline = Date.now() + STEP_TIMEOUT_MS;
    let st = await readChipState();
    while (Date.now() < deadline) {
      st = await readChipState();
      const phaseOk = !assertions.phase || assertions.phase.includes(st.phase);
      const stateOk = !assertions.state || assertions.state.includes(st.state);
      const statusOk = !assertions.statusCode || assertions.statusCode.includes(statusEntry(st)?.code);
      const okTrueOk = !assertions.okTrue || statusEntry(st)?.ok === true;
      if (phaseOk && stateOk && statusOk && okTrueOk) break;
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
  await freezeRender();
  await layoutCheck('chipFlow-start', 1600, 1000);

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
  await freezeRender();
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

// ---- 全局采集项兜底计入失败：pageerror / 非导航取消 requestFailed / 4xx-5xx 响应 ----
// 导航导致的 ERR_ABORTED 已归入 navigatedAborted，不计失败；其余 requestFailed 与 4xx/5xx 必须失败。
for (const e of result.pageErrors) recordFailure('global', 'pageerror', e);
for (const e of result.requestFailed) recordFailure('global', 'requestfailed', `${e.url} (${e.failure})`, e);
for (const e of result.badResponses) recordFailure('global', 'badresponse', `${e.url} → ${e.status} (${e.type})`, e);

const smokeFailed = result.smoke.filter((s) => s.readyTimedOut || s.error).length;
const chipFailed = result.chipFlow.filter((c) => !c.ok).length;
const layoutFailed = result.layout.filter((l) => !l.ok).length;
result.summary = {
  smokeTotal: result.smoke.length,
  smokeFailed,
  chipSteps: result.chipFlow.length,
  chipFailed,
  layoutTotal: result.layout.length,
  layoutFailed,
  uce: result.uceCheck?.verdict ?? 'error',
  pageErrors: result.pageErrors.length,
  requestFailed: result.requestFailed.length,
  badResponses: result.badResponses.length,
  failures: result.failures.length,
};
result.ok = result.summary.smokeFailed === 0
  && result.summary.chipFailed === 0
  && result.summary.layoutFailed === 0
  && result.summary.uce === 'pass'
  && result.summary.pageErrors === 0
  && result.summary.requestFailed === 0
  && result.summary.badResponses === 0;

try { await browser.close(); } catch { /* 浏览器可能已崩溃 */ }
try { if (devProc) devProc.kill('SIGTERM'); } catch { /* noop */ }

result.finishedAt = new Date().toISOString();
writeFileSync(path.join(outDir, 'result.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify({
  ok: result.ok,
  ...result.summary,
  outDir,
}, null, 2));
