// Static server + Edge headless (CDP) smoke test & screenshot capture for apps/lab3d.
// Usage: node tools/asset-opt/edge_capture.mjs --root <dir> --port 8787 --cdp-port 9333 --out <dir> --prefix after --labs 01,09 [--no-shots]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

const args = process.argv.slice(2);
function arg(name, def) {
  const i = args.indexOf('--' + name);
  return i >= 0 ? args[i + 1] : def;
}
const ROOT = path.resolve(arg('root', '.'));
const PORT = Number(arg('port', 8787));
const CDP_PORT = Number(arg('cdp-port', 9333));
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'lab3d-p1-shots')));
const PREFIX = arg('prefix', 'after');
const LABS = arg('labs', '01,09').split(',').filter(Boolean).map(s => /^\d$/.test(s) ? '0' + s : s);
const SHOTS = !args.includes('--no-shots');
const EDGE = arg('edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.glb': 'model/gltf-binary', '.webp': 'image/webp',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.woff2': 'font/woff2',
  '.mp4': 'video/mp4', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8',
};

fs.mkdirSync(OUT, { recursive: true });

const server = http.createServer((req, res) => {
  try {
    const u = new URL(req.url, 'http://x');
    let p = decodeURIComponent(u.pathname);
    let fp = path.join(ROOT, p);
    if (p.endsWith('/')) fp = path.join(fp, 'index.html');
    if (!fp.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
    if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      if (fs.existsSync(path.join(fp, 'index.html'))) fp = path.join(fp, 'index.html');
      else { res.writeHead(404); res.end('not found'); return; }
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(fp).pipe(res);
  } catch (e) { res.writeHead(500); res.end(String(e)); }
});

const sleep = ms => new Promise(r => setTimeout(r, ms));

function launchEdge(userDir) {
  return spawn(EDGE, [
    '--headless=new', '--use-angle=d3d11', '--ignore-gpu-blocklist',
    `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${userDir}`,
    '--window-size=1600,1000', '--force-device-scale-factor=1', '--hide-scrollbars',
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking',
    'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
}

async function waitJson(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try { const r = await fetch(url); if (r.ok) return await r.json(); } catch {}
    await sleep(150);
  }
  throw new Error('timeout waiting ' + url);
}

class CDP {
  constructor(wsUrl) { this.ws = new WebSocket(wsUrl); this.id = 0; this.pending = new Map(); this.handlers = []; }
  async open() {
    await new Promise((res, rej) => { this.ws.addEventListener('open', res); this.ws.addEventListener('error', rej); });
    this.ws.addEventListener('message', ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error))); else resolve(msg.result);
      } else if (msg.method) {
        for (const h of this.handlers) h(msg);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression, awaitPromise = false) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise });
    if (r.exceptionDetails) throw new Error('eval exception: ' + JSON.stringify(r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    return r.result?.value;
  }
  close() { try { this.ws.close(); } catch {} }
}

async function main() {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lab3d-edge-'));
  const edge = launchEdge(userDir);
  let edgeErr = '';
  edge.stderr.on('data', d => { edgeErr += d.toString(); if (edgeErr.length > 20000) edgeErr = edgeErr.slice(-10000); });

  let report = { root: ROOT, prefix: PREFIX, labs: {}, errors: {}, timestamp: new Date().toISOString() };
  try {
    const targets = await waitJson(`http://127.0.0.1:${CDP_PORT}/json/list`);
    const page = targets.find(t => t.type === 'page');
    if (!page) throw new Error('no page target');
    const cdp = new CDP(page.webSocketDebuggerUrl);
    await cdp.open();
    const consoleErrors = [], pageErrors = [], netErrors = [];
    cdp.handlers.push(msg => {
      if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'assert'].includes(msg.params.type)) {
        consoleErrors.push(msg.params.args.map(a => a.value ?? a.description ?? a.type).join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        pageErrors.push(msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text || 'exception');
      } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
        consoleErrors.push('[log] ' + msg.params.entry.text + ' ' + (msg.params.entry.url || ''));
      } else if (msg.method === 'Network.loadingFailed') {
        netErrors.push(`${msg.params.errorText} ${msg.params.blockedReason || ''}`.trim());
      } else if (msg.method === 'Network.responseReceived' && msg.params.response.status >= 400) {
        netErrors.push(`HTTP ${msg.params.response.status} ${msg.params.response.url}`);
      }
    });
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    await cdp.send('Log.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false });
    // Instant camera snap (no travel epsilon) => pixel-aligned before/after screenshots.
    await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

    for (const lab of LABS) {
      consoleErrors.length = 0; pageErrors.length = 0; netErrors.length = 0;
      const url = `http://127.0.0.1:${PORT}/apps/lab3d/?lab=${lab}`;
      const navRes = await cdp.send('Page.navigate', { url });
      if (navRes.errorText) console.log('  navigate error', navRes.errorText);
      let state = null;
      const start = Date.now();
      let polls = 0;
      while (Date.now() - start < 120000) {
        try {
          const raw = await cdp.eval(`(()=>{const g=window.BenchGame;if(!g)return '';try{return JSON.stringify({ready:g.ready,roomReady:g.roomReady,dressingDone:g.dressingDone,adapter:g.adapter,course:g.course&&g.course.id});}catch(e){return JSON.stringify({err:String(e)});}})()`);
          if (raw) { state = JSON.parse(raw); if (state.ready && state.roomReady && state.dressingDone) break; }
        } catch {}
        polls++;
        await sleep(400);
      }
      if (!state) {
        console.log('  wait timeout; href=', await cdp.eval('location.href').catch(e => String(e)));
        console.log('  benchgame=', await cdp.eval('typeof window.BenchGame').catch(e => String(e)));
        console.log('  body=', (await cdp.eval('document.body ? document.body.innerText.slice(0,500) : "nobody"').catch(e => String(e))));
        console.log('  errors so far', JSON.stringify({consoleErrors, pageErrors, netErrors}));
      }
      await sleep(400);
      // Dismiss the first-visit controls guide dialog so screenshots show the workbench.
      const dismissed = await cdp.eval(`(()=>{const d=document.querySelector('dialog.controls-guide');if(d&&d.open){const b=d.querySelector('.controls-guide-start');b.click();return 'start';}return '';})()`).catch(() => '');
      await sleep(300);
      const metricsRaw = await cdp.eval(`(()=>{const g=window.BenchGame;const r=g.renderInfo;const m=g.gpuMemory;return JSON.stringify({state:{ready:g.ready,roomReady:g.roomReady,dressingDone:g.dressingDone,adapter:g.adapter,course:g.course&&g.course.id},renderInfo:{frame:r.frame,calls:r.calls,triangles:r.triangles,points:r.points,lines:r.lines},gpuMemory:{geometries:m.geometries,textures:m.textures,programs:m.programs}});})()`);
      report.labs[lab] = { url, state, metrics: JSON.parse(metricsRaw), errors: { console: [...consoleErrors], page: [...pageErrors], network: [...netErrors] } };

      if (SHOTS) {
        const shotDir = path.join(OUT, `lab${lab}`);
        fs.mkdirSync(shotDir, { recursive: true });
        const capture = async (name, action) => {
          await cdp.eval(action);
          // wait for camera travel to settle
          const t0 = Date.now();
          while (Date.now() - t0 < 10000) {
            const settled = await cdp.eval('window.BenchGame && window.BenchGame.settled');
            if (settled) break;
            await sleep(120);
          }
          await sleep(650);
          const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
          fs.writeFileSync(path.join(shotDir, name), Buffer.from(data, 'base64'));
        };
        const shotNames = ['overview.png', 'trainer-closeup.png', 'scope-closeup.png', 'gen-closeup.png',
          'multimeter-closeup.png', 'millivolt-closeup.png', 'psu-closeup.png'];
        await capture('overview.png', 'window.BenchGame.home(true)');
        await capture('trainer-closeup.png', "window.BenchGame.focus('board')");
        await capture('scope-closeup.png', "window.BenchGame.focus('scope')");
        await capture('gen-closeup.png', "window.BenchGame.focus('gen')");
        await capture('multimeter-closeup.png', "window.BenchGame.focus('dmm')");
        await capture('millivolt-closeup.png', "window.BenchGame.focus('millivolt')");
        await capture('psu-closeup.png', "window.BenchGame.focus('psu')");
        report.labs[lab].shots = shotNames.map(x => path.join(shotDir, x));
        // restore home for next lab cleanliness
        await cdp.eval('window.BenchGame.home(true)');
      }
      console.log(`lab ${lab}: ready=${state?.ready} roomReady=${state?.roomReady} dressingDone=${state?.dressingDone} adapter=${state?.adapter}`);
      console.log(`  metrics ${JSON.stringify(report.labs[lab].metrics)}`);
      if (consoleErrors.length || pageErrors.length || netErrors.length) {
        console.log('  ERRORS', JSON.stringify(report.labs[lab].errors));
      }
    }
    try { await cdp.send('Browser.close'); } catch {}
    cdp.close();
  } finally {
    try { edge.kill(); } catch {}
    server.close();
    try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {}
  }
  const reportPath = path.join(OUT, `report-${PREFIX}.json`);
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log('REPORT', reportPath);
  const anyErr = Object.values(report.labs).some(l => l.errors.console.length || l.errors.page.length || l.errors.network.length) ||
    Object.values(report.labs).some(l => !l.state?.ready || !l.state?.roomReady || !l.state?.dressingDone);
  if (anyErr) process.exitCode = 2;
}

main().catch(e => { console.error('FATAL', e); try { server.close(); } catch {} process.exit(1); });
