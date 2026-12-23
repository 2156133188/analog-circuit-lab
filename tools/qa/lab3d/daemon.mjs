// Long-lived Playwright Edge session driven over a local TCP port.
// Usage: node daemon.mjs <port> <profileDir>
// Commands: JSON lines on the socket -> JSON lines back.
import { chromium } from '../e2e-driver/node_modules/playwright-core/index.mjs';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';

const port = Number(process.argv[2] || 8790);
const profile = process.argv[3] || 'tools/qa/lab3d/profile';
const shots = path.resolve('tools/qa/lab3d/shots');
fs.mkdirSync(shots, { recursive: true });
fs.mkdirSync(profile, { recursive: true });

const context = await chromium.launchPersistentContext(path.resolve(profile), {
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--window-size=1440,900', '--no-first-run', '--disable-features=msEdgeSidebarV2'],
  viewport: { width: 1440, height: 900 },
  locale: 'zh-CN',
});
const page = context.pages()[0] || await context.newPage();
const logs = [];
page.on('console', m => { if (m.type() === 'error') logs.push('[console.error] ' + m.text()); else if (m.type() === 'warning') logs.push('[console.warn] ' + m.text().slice(0, 300)); });
page.on('pageerror', e => logs.push('[pageerror] ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));

async function waitReady(timeout = 45000) {
  await page.waitForFunction(() => window.BenchGame?.ready === true, null, { timeout });
}
async function settle() {
  await page.waitForFunction(() => { const g = window.BenchGame; return !g || (g.settled && !g.hardware?.patchMoving && !g.leads?.connecting); }, null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(120);
}
function emit(obj) { return JSON.stringify(obj === undefined ? null : obj); }

const handlers = {
  async open({ url, fresh = false, clearControlsGuide = true }) {
    if (fresh) {
      await page.goto('http://127.0.0.1:8765/__blank__', { waitUntil: 'domcontentloaded' }).catch(() => {});
      await page.evaluate(() => localStorage.clear()).catch(() => {});
    }
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await waitReady();
    if (clearControlsGuide) {
      const start = page.locator('.controls-guide-start');
      if (await start.isVisible().catch(() => false)) { await start.click(); await page.waitForTimeout(250); }
      else {
        const close = page.locator('.controls-guide-close');
        if (await close.isVisible().catch(() => false)) { await close.click(); await page.waitForTimeout(200); }
      }
    }
    await settle();
    return { ok: true, url: page.url() };
  },
  async reload({ clearControlsGuide = true }) {
    await page.reload({ waitUntil: 'domcontentloaded' });
    await waitReady();
    if (clearControlsGuide) {
      const close = page.locator('.controls-guide-close');
      if (await close.isVisible().catch(() => false)) { await close.click(); await page.waitForTimeout(200); }
      const start = page.locator('.controls-guide-start');
      if (await start.isVisible().catch(() => false)) { await start.click(); await page.waitForTimeout(250); }
    }
    await settle();
    return { ok: true };
  },
  async clearStorage() { await page.evaluate(() => localStorage.clear()); return { ok: true }; },
  async eval({ code }) {
    const r = await page.evaluate(async (code) => {
      try { const fn = new Function('return (async()=>{' + code + '})()'); return { value: await fn() }; }
      catch (e) { return { error: String(e && e.stack || e) }; }
    }, code);
    if (r.error) throw new Error(r.error);
    return r.value;
  },
  async mouse({ x, y, action = 'click', steps = 1, button = 'left', delay = 24 }) {
    if (x === undefined || y === undefined) return { ok: false, error: 'x,y required' };
    if (action === 'click') { await page.mouse.move(x, y, { steps }); await page.waitForTimeout(30); await page.mouse.down({ button }); await page.waitForTimeout(delay); await page.mouse.up({ button }); }
    else if (action === 'move') await page.mouse.move(x, y, { steps });
    else if (action === 'down') await page.mouse.down({ button });
    else if (action === 'up') await page.mouse.up({ button });
    else if (action === 'rdown') { await page.mouse.move(x, y, { steps }); await page.mouse.down({ button: 'right' }); }
    return { ok: true };
  },
  async drag({ x1, y1, x2, y2, steps = 8, hold = 60 }) {
    await page.mouse.move(x1, y1); await page.waitForTimeout(30);
    await page.mouse.down(); await page.waitForTimeout(hold);
    await page.mouse.move(x2, y2, { steps }); await page.waitForTimeout(hold);
    await page.mouse.up();
    return { ok: true };
  },
  async key({ key, count = 1 }) {
    for (let i = 0; i < count; i++) { await page.keyboard.press(key); await page.waitForTimeout(40); }
    return { ok: true };
  },
  async type({ text }) { await page.keyboard.type(text, { delay: 15 }); return { ok: true }; },
  async click({ selector, nth = 0, force = false, timeout = 4000 }) {
    const loc = page.locator(selector).nth(nth);
    await loc.click({ timeout, force });
    return { ok: true };
  },
  async dom({ selector }) {
    return await page.evaluate((sel) => { const e = document.querySelector(sel); return e ? { text: e.innerText, html: e.outerHTML.slice(0, 4000), visible: !!(e.offsetWidth || e.offsetHeight) } : null; }, selector);
  },
  async visible({ selector }) {
    return await page.locator(selector).first().isVisible().catch(() => false);
  },
  async shot({ name, clip }) {
    const file = path.join(shots, (name || 'shot') + '.png');
    const opts = { path: file };
    if (clip) opts.clip = { x: clip[0], y: clip[1], width: clip[2], height: clip[3] };
    await page.screenshot(opts);
    return { ok: true, file };
  },
  async settle() { await settle(); return { ok: true }; },
  async guide() {
    return await page.evaluate(() => {
      const g = window.BenchGame;
      const card = document.querySelector('.guide-card');
      const q = s => document.querySelector(s);
      const vis = e => !!(e && (e.offsetWidth || e.offsetHeight) && !e.hidden);
      const btns = [...document.querySelectorAll('.lab-guide .guide-actions button')].filter(vis).map(b => ({ text: b.textContent.trim(), cls: b.className, id: b.dataset.more !== undefined ? 'more' : b.dataset.locate !== undefined ? 'locate' : b.dataset.peek !== undefined ? 'peek' : b.dataset.trace !== undefined ? 'trace' : b.className }));
      const cur = document.querySelector('.guide-timeline li[data-state="now"]');
      const items = [...document.querySelectorAll('.guide-timeline li')];
      return {
        kicker: q('.guide-kicker')?.innerText, count: q('.guide-count')?.innerText,
        title: q('.guide-live h2')?.innerText, summary: q('.guide-live .guide-summary')?.innerText,
        details: vis(q('.guide-details')) ? q('.guide-details')?.innerText : '', actions: btns,
        currentIndex: items.indexOf(cur), currentName: cur?.innerText.replace(/\n/g, ' '),
        resultOpen: !!document.querySelector('.guide-result[open]'),
        readerOpen: [...document.querySelectorAll('dialog.original-reader[open]')].map(d => d.getAttribute('aria-label')),
        step: g?.guide?.step ? { id: g.guide.step.id, action: g.guide.step.action, anchor: g.guide.step.anchor, secondary: g.guide.step.secondary, automation: g.guide.step.automation, station: g.guide.step.station, waiting: g.guide.step.waiting, phase: g.guide.step.phase, key: g.guide.step.key } : null,
      };
    });
  },
  async report() {
    return await page.evaluate(() => {
      const d = document.querySelector('dialog.report-reader[open]') || document.querySelector('dialog.report-reader');
      if (!d) return null;
      const inputs = [...d.querySelectorAll('.report-page input, .report-page textarea, input[data-field], textarea[data-field]')].map((el, i) => ({ i, field: el.dataset.field, tag: el.tagName, value: el.value, rect: (() => { const r = el.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; })(), visible: !!(el.offsetWidth || el.offsetHeight), attrs: [...el.attributes].map(a => a.name + '=' + a.value).join(' ') })).filter(x => x.tag !== 'TEXTAREA' || x.visible);
      const sketches = [...d.querySelectorAll('canvas, svg[data-sketch], .report-sketch')].map((el, i) => ({ i, tag: el.tagName, cls: el.className.baseVal ?? el.className, rect: (() => { const r = el.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; })() }));
      return { open: d.open, page: d.querySelector('output[data-page]')?.textContent, inputs, sketches, active: document.activeElement?.tagName + '.' + document.activeElement?.className + ' f=' + document.activeElement?.dataset?.field };
    });
  },
  async project({ world }) {
    return await page.evaluate((p) => {
      const g = window.BenchGame, c = g.camera, canvas = document.querySelector('canvas');
      const cam = c;
      cam.updateMatrixWorld(true);
      const V = c.position.constructor;
      const v = new V(p[0], p[1], p[2]).project(cam);
      const r = canvas.getBoundingClientRect();
      return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, ndcZ: v.z, rect: [r.left, r.top, r.width, r.height] };
    }, world);
  },
  async worldOf({ kind, id, end, key }) {
    const out = await page.evaluate((json) => {
      const { kind, id, end, key } = JSON.parse(json);
      const g = window.BenchGame, V = g.camera.position.constructor;
      g.scene.updateMatrixWorld(true);
      if (kind === 'control') { const c = g.devices.controls.get(id); return c ? c.mesh.getWorldPosition(new V()).toArray() : null; }
      if (kind === 'port') { const p = g.hardware.portPos ? g.hardware.portPos(id) : null; if (p) return p.toArray(); const t = g.hardware.targets.find(t => t.id === id || t.slot === id); return t ? t.pos.toArray() : null; }
      if (kind === 'lead') { const p = g.leads.leadPosition(id); return p ? p.toArray() : null; }
      if (kind === 'plug') { const js = g.hardware.jumpPlugs || []; const j = js.find(j => j.key === key || (j.a === id && j.b === (end || j.b))); return j ? (end === 'a' ? j.aWorld : j.bWorld) : null; }
      if (kind === 'chip') { const h = g.hardware.chipHolder; if (!h) return null; const p = h.positions[id]; return p ? p.toArray() : null; }
      return null;
    }, JSON.stringify({ kind, id, end, key }));
    return out;
  },
  async clickWorld({ world, focus, settleAfter = true, delay = 28, offset = [0, 0] }) {
    if (focus) { await page.evaluate((s) => window.BenchGame.focus(s), focus); await settle(); }
    const p = await handlers.project({ world });
    const x = p.x + offset[0], y = p.y + offset[1];
    await page.mouse.move(x, y, { steps: 2 }); await page.waitForTimeout(40);
    await page.mouse.down(); await page.waitForTimeout(delay); await page.mouse.up();
    if (settleAfter) await settle();
    return { x, y, ndcZ: p.ndcZ };
  },
  async tip() { return await page.evaluate(() => document.getElementById('pointer-tip')?.textContent || ''); },
  async logs({ clear = true }) { const out = logs.slice(); if (clear) logs.length = 0; return out; },
  async close() { await context.close().catch(() => {}); setTimeout(() => process.exit(0), 200); return { ok: true }; },
};

const server = net.createServer(socket => {
  let buf = '';
  socket.on('error', () => {});
  socket.on('data', async chunk => {
    buf += chunk.toString('utf8');
    let idx;
    while ((idx = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, idx); buf = buf.slice(idx + 1);
      if (!line.trim()) continue;
      let msg;
      try {
        msg = JSON.parse(line);
        const fn = handlers[msg.cmd];
        if (!fn) throw new Error('unknown cmd ' + msg.cmd);
        const result = await fn(msg);
        try { socket.write(emit({ _id: msg._id, result }) + '\n'); } catch {}
      } catch (e) {
        try { socket.write(emit({ _id: msg?._id, error: String(e && e.stack || e) }) + '\n'); } catch {}
      }
    }
  });
});
server.listen(port, '127.0.0.1', () => console.log('lab3d daemon listening on ' + port));