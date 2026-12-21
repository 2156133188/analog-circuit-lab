// Lane 7 QA · 静态盘点 + 可选无头浏览器首屏截图 / 性能基线
// 用法：node tools/qa/perf-baseline.mjs [--json] [--no-shot]
// 产物：docs/deepseek/qa/baseline/perf-baseline.json；截图存 baseline/screenshots/。
// 说明：CLI 无头环境无法稳定采样 RAF 帧率，FPS 记为 null 并写明原因；
//       首屏可用性以 HTTP 探活 + 截图为准。新应用 lab-next 落地后同样纳入盘点。
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..', '..');
const baselineDir = path.join(repo, 'docs', 'deepseek', 'qa', 'baseline');
const shotDir = path.join(baselineDir, 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });

const wantShot = !process.argv.includes('--no-shot');

const SKIP_DIRS = new Set(['node_modules', 'dist', '.edge-profile']);
function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.isDirectory()) { if (!SKIP_DIRS.has(ent.name)) walk(path.join(dir, ent.name), out); }
    else out.push(path.join(dir, ent.name));
  }
  return out;
}

function inventory(dir) {
  const files = walk(dir);
  const bytes = files.reduce((n, f) => n + (fs.statSync(f).size || 0), 0);
  const largest = files
    .map(f => ({ rel: path.relative(repo, f), bytes: fs.statSync(f).size }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 10);
  return { files: files.length, bytes, largest };
}

const result = {
  checkedAt: new Date().toISOString(),
  static: {
    oldLab3d: inventory(path.join(repo, 'apps', 'lab3d', 'game', 'assets')),
    labNext: fs.existsSync(path.join(repo, 'apps', 'lab-next'))
      ? inventory(path.join(repo, 'apps', 'lab-next'))
      : null,
  },
  http: { probes: [] },
  browser: { available: false, engine: null, shots: [], fps: null, fpsReason: '' },
  gaps: [],
};

// ---------- HTTP 探活（旧版 lab3d） ----------
const lab3d = path.join(repo, 'apps', 'lab3d');
let server = null;
let port = 0;
try {
  const sock = net.createServer();
  await new Promise(res => sock.listen(0, '127.0.0.1', res));
  port = sock.address().port;
  sock.close();

  server = spawn('py', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: lab3d, stdio: 'ignore' });
  const base = `http://127.0.0.1:${port}`;

  const probe = async rel => {
    const url = base + rel;
    const t0 = process.hrtime.bigint();
    try {
      const res = await fetch(url, { redirect: 'follow' });
      const ttfb = Number(process.hrtime.bigint() - t0) / 1e6;
      const len = Number(res.headers.get('content-length') || 0);
      result.http.probes.push({ rel, status: res.status, ttfbMs: Math.round(ttfb), bytes: len });
      return res.ok;
    } catch (e) {
      result.http.probes.push({ rel, status: 0, error: e.message });
      return false;
    }
  };

  // 等服务起来
  let up = false;
  for (let i = 0; i < 20; i++) {
    try { const r = await fetch(base + '/', { method: 'HEAD' }); if (r.ok) { up = true; break; } } catch { await new Promise(r => setTimeout(r, 150)); }
  }
  if (!up) throw new Error('本地静态服务未在超时内就绪');

  await probe('/');
  await probe('/game/runtime.js');
  for (const id of ['01', '02', '05', '08', '09']) await probe(`/game/assets/course-documents/${id}/index.json`);

  // ---------- 无头浏览器截图 ----------
  if (wantShot) {
    const browsers = [
      ['edge', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'],
      ['edge', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'],
      ['chrome', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'],
    ];
    const found = browsers.find(([, p]) => fs.existsSync(p));
    if (found) {
      result.browser.available = true;
      result.browser.engine = found[0];
      result.browser.webgl = 'headless 内带 swiftshader 兜底；若截图仍为「硬件 WebGL 不可用」层，说明无头环境无法跑 3D，留待真机/有头走查（见 L7-017）';
      const profileDir = path.join(os.tmpdir(), 'lab-next-qa-edge-profile');
      fs.mkdirSync(profileDir, { recursive: true });
      const shots = [['cover', '/'], ['lab02', '/?lab=02'], ['lab09', '/?lab=09']];
      for (const [name, rel] of shots) {
        const shotPath = path.join(shotDir, `lab3d-${name}.png`);
        try {
          execFileSync(found[1], [
            '--headless=new', '--no-first-run', '--hide-scrollbars',
            '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader',
            `--user-data-dir=${profileDir}`,
            '--window-size=1280,800', `--screenshot=${shotPath}`, base + rel,
          ], { timeout: 25000 });
          if (fs.existsSync(shotPath)) result.browser.shots.push(path.relative(repo, shotPath));
        } catch (e) {
          result.browser.shots.push({ name, error: e.message });
        }
      }
      result.browser.fpsReason = 'CLI 无头环境未挂载 RAF 采样循环；帧率需在有头/真机走查时用性能面板或 FPS 计数器补测。';
    } else {
      result.gaps.push('未检测到 Edge/Chrome；本轮无浏览器截图，仅静态+HTTP 兜底。');
      result.browser.fpsReason = '无可用浏览器；FPS 与截图待环境具备后补测。';
    }
  }
} catch (e) {
  result.gaps.push('HTTP 探活失败: ' + e.message);
} finally {
  if (server) { try { server.kill(); } catch {} }
}

const outPath = path.join(baselineDir, 'perf-baseline.json');
fs.writeFileSync(outPath, JSON.stringify(result, null, 2));

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log('=== 性能/资源基线 ===');
  console.log('旧版资产:', JSON.stringify(result.static.oldLab3d));
  console.log('HTTP 探活:');
  result.http.probes.forEach(p => console.log(`  ${p.status} ${p.rel}${p.ttfbMs ? ' · ' + p.ttfbMs + ' ms' : ''}`));
  console.log(`浏览器可用: ${result.browser.available} (${result.browser.engine || '无'})`);
  console.log('截图:', JSON.stringify(result.browser.shots));
  if (result.gaps.length) result.gaps.forEach(g => console.log('  - ' + g));
  console.log('基线 JSON: ' + path.relative(repo, outPath));
}
