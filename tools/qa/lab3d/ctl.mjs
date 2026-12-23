// Client + macro runner for daemon.mjs.
// Usage: node ctl.mjs '<json command or array>' | @file.json [--quiet]
import net from 'node:net';
import fs from 'node:fs';
const port = Number(process.env.LAB_PORT || 8790);
const arg = process.argv[2];
if (!arg) { console.error('usage: ctl.mjs <json|@file>'); process.exit(1); }
const raw = arg.startsWith('@') ? fs.readFileSync(arg.slice(1), 'utf8') : arg;
const parsed = JSON.parse(raw);
const cmds = Array.isArray(parsed) ? parsed : [parsed];
const quiet = process.argv.includes('--quiet');
const socket = net.connect(port, '127.0.0.1');
let buf = '', nextId = 1; const waiting = new Map();
socket.on('data', chunk => {
  buf += chunk.toString('utf8');
  let i;
  while ((i = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, i); buf = buf.slice(i + 1);
    const msg = JSON.parse(line); const w = waiting.get(msg._id); waiting.delete(msg._id);
    if (w) msg.error ? w.reject(new Error(msg.error)) : w.resolve(msg.result);
  }
});
function rpc(cmd, args = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => { waiting.set(id, { resolve, reject }); socket.write(JSON.stringify({ ...args, cmd, _id: id }) + '\n'); });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const { press, ...kw } = {};
async function worldOf(args) { return await rpc('worldOf', args); }
async function clickWorldPoint(world, { settleAfter = true, steps = 2, hold = 30, offset = [0, 0], focus } = {}) {
  if (focus) { await rpc('eval', { code: `window.BenchGame.focus(${JSON.stringify(focus)});return 1` }); await rpc('settle'); await sleep(120); }
  const p = await rpc('project', { world });
  if (!p || p.x === null) throw new Error('project failed');
  await rpc('mouse', { x: p.x + offset[0], y: p.y + offset[1], action: 'click', steps, delay: hold });
  if (settleAfter) await rpc('settle');
  return p;
}
const macros = {
  async lead(c, log) {
    const w = await worldOf({ kind: 'lead', id: c.id });
    if (!w) throw new Error('lead not found ' + c.id);
    if (c.focusLead) { /* handled by caller via focus */ }
    const p1 = await clickWorldPoint(w, { settleAfter: false, steps: 1 });
    const held = await rpc('eval', { code: `return window.BenchGame.leads.held` });
    if (!held) {
      // try again with focus home
      await rpc('eval', { code: `window.BenchGame.home(true);return 1` });
      await sleep(250);
      const w2 = await worldOf({ kind: 'lead', id: c.id });
      await clickWorldPoint(w2, { settleAfter: false, steps: 1 });
    }
    if (!c.port) { log.push({ clicked: c.id, held: await rpc('eval', { code: 'return window.BenchGame.leads.held' }) }); return; }
    const pw = await worldOf({ kind: 'port', id: c.port });
    if (!pw) throw new Error('port not found ' + c.port);
    let p2 = await rpc('project', { world: pw });
    if (p2.x < 30 || p2.x > 1040 || p2.y < 50 || p2.y > 800) {
      // target is not in view: use the guide's own "找位置" control to get there
      await rpc('click', { selector: '.lab-guide [data-locate]' }); await sleep(250);
      await rpc('click', { selector: '.lab-guide [data-locate]' }); await rpc('settle'); await sleep(300);
      p2 = await rpc('project', { world: pw });
    }
    await rpc('mouse', { x: p2.x, y: p2.y, action: 'move', steps: 8 });
    await sleep(180);
    const cand = await rpc('eval', { code: `const g=window.BenchGame;return {held:g.leads.held,cand:g.leads.candidate,label:g.leads.candidateLabel,pos:g.leads.leadPosition(g.leads.held||'')?.toArray?.()}` });
    await rpc('mouse', { x: p2.x, y: p2.y, action: 'click', steps: 1, delay: 30 });
    await sleep(120); await rpc('settle'); await sleep(350);
    const after = await rpc('eval', { code: `const g=window.BenchGame;return {held:g.leads.held,connected:g.state.leads[${JSON.stringify(c.id)}]}` });
    log.push({ lead: c.id, port: c.port, p1: [Math.round(p1.x), Math.round(p1.y)], p2: [Math.round(p2.x), Math.round(p2.y)], cand, after });
  },
  async port(c, log) {
    const w = await worldOf({ kind: 'port', id: c.id });
    if (!w) throw new Error('port not found ' + c.id);
    const p = await clickWorldPoint(w, { settleAfter: true, focus: c.focus, steps: 1 });
    log.push({ port: c.id, xy: [Math.round(p.x), Math.round(p.y)] });
  },
  async patch(c, log) {
    if (c.focus) { await rpc('eval', { code: `window.BenchGame.focus(${JSON.stringify(c.focus)});return 1` }); await rpc('settle'); await sleep(120); }
    const w1 = await worldOf({ kind: 'port', id: c.a }); const w2 = await worldOf({ kind: 'port', id: c.b });
    const p1 = await rpc('project', { world: w1 });
    await rpc('mouse', { x: p1.x, y: p1.y, action: 'click', steps: 1, delay: 30 }); await sleep(100);
    const held1 = await rpc('eval', { code: 'return window.BenchGame.hardware.patchHeld' });
    const p2 = await rpc('project', { world: w2 });
    await rpc('mouse', { x: p2.x, y: p2.y, action: 'move', steps: 8 }); await sleep(250);
    await rpc('mouse', { x: p2.x, y: p2.y, action: 'click', steps: 1, delay: 30 }); await sleep(120); await rpc('settle'); await sleep(200);
    const after = await rpc('eval', { code: `const h=window.BenchGame.hardware;return {held:h.patchHeld,has:h.hasPatch(${JSON.stringify(c.a)},${JSON.stringify(c.b)})}` });
    log.push({ patch: [c.a, c.b], held1, p1: [Math.round(p1.x), Math.round(p1.y)], p2: [Math.round(p2.x), Math.round(p2.y)], after });
  },
  async unpatch(c, log) {
    // Overview first: the board fits the screen and the guide card only covers x>1090.
    await rpc('eval', { code: `window.BenchGame.focus('home');return 1` }); await rpc('settle'); await sleep(350);
    const key = [c.a, c.b].sort().join('/');
    const info = await rpc('eval', { code: `const g=window.BenchGame;const j=g.hardware.jumpPlugs.find(j=>j.key===${JSON.stringify(key)});if(!j)return null;const leads=Object.values(g.state.leads||{});return {j,occupied:[leads.includes(j.a),leads.includes(j.b)]}` });
    if (!info) throw new Error('no patch ' + key);
    const { j, occupied } = info;
    // Prefer an end without a lead plug (a lead plug sits on top and would be picked instead).
    let ends = [c.end || 'b', c.end === 'a' ? 'b' : 'a'];
    if (occupied[0] && !occupied[1]) ends = ['b', 'a']; else if (occupied[1] && !occupied[0]) ends = ['a', 'b'];
    let done = false;
    for (const end of ends) {
      for (let attempt = 0; attempt < 2 && !done; attempt++) {
        const world = end === 'a' ? j.aWorld : j.bWorld;
        const p = await rpc('project', { world });
        if (!p || p.x < 25 || p.x > 1085 || p.y < 60 || p.y > 830) continue;
        await rpc('mouse', { x: p.x, y: p.y, action: 'move', steps: 6 }); await sleep(150);
        await rpc('mouse', { x: p.x, y: p.y, action: 'click', steps: 1, delay: 30 }); await rpc('settle'); await sleep(250);
        const has = await rpc('eval', { code: `return window.BenchGame.hardware.hasPatch(${JSON.stringify(c.a)},${JSON.stringify(c.b)})` });
        if (!has) done = true;
      }
      if (done) break;
    }
    const after = await rpc('eval', { code: `const h=window.BenchGame.hardware;return {has:h.hasPatch(${JSON.stringify(c.a)},${JSON.stringify(c.b)}),held:h.patchHeld,keys:h.jumpPlugs.map(j=>j.key)}` });
    log.push({ unpatch: key, after });
  },
  async control(c, log) {
    const w = await worldOf({ kind: 'control', id: c.key });
    if (!w) throw new Error('control not found ' + c.key);
    const times = c.times || 1;
    let p = null;
    for (let i = 0; i < times; i++) {
      p = await clickWorldPoint(w, { settleAfter: c.settle !== false, steps: 1, hold: 26, focus: i === 0 ? c.focus : undefined });
      if (c.delay) await sleep(c.delay);
    }
    log.push({ control: c.key, times, xy: p && [Math.round(p.x), Math.round(p.y)] });
  },
  async dragControl(c, log) {
    if (c.focus) { await rpc('eval', { code: `window.BenchGame.focus(${JSON.stringify(c.focus)});return 1` }); await rpc('settle'); await sleep(120); }
    const w = await worldOf({ kind: 'control', id: c.key });
    const p = await rpc('project', { world: w });
    await rpc('drag', { x1: p.x, y1: p.y, x2: p.x + (c.dx || 0), y2: p.y + (c.dy || 0), steps: c.steps || 10 });
    await rpc('settle');
    log.push({ dragControl: c.key });
  },
  async focus(c, log) { await rpc('eval', { code: `window.BenchGame.focus(${JSON.stringify(c.station)});return 1` }); await rpc('settle'); await sleep(150); log.push({ focus: c.station }); },
  async home(c, log) { await rpc('key', { key: 'Escape' }); await rpc('settle'); await sleep(250); log.push({ home: true }); },
  async primary(c, log) {
    await rpc('click', { selector: c.selector || '.lab-guide .guide-primary' });
    await rpc('settle'); await sleep(c.wait || 250);
    log.push({ primary: true });
  },
  async clickSel(c, log) { await rpc('click', { selector: c.selector, nth: c.nth || 0, force: !!c.force }); await rpc('settle'); await sleep(c.wait || 150); log.push({ click: c.selector }); },
  async key(c, log) { await rpc('key', { key: c.key, count: c.count || 1 }); await rpc('settle'); log.push({ key: c.key }); },
  async wait(c, log) { await sleep(c.ms || 300); log.push({ wait: c.ms }); },
  async open(c, log) { const r = await rpc('open', { url: c.url, fresh: !!c.fresh }); log.push(r); },
  async reload(c, log) { const r = await rpc('reload', {}); log.push(r); },
  async shot(c, log) { const r = await rpc('shot', { name: c.name }); log.push({ shot: c.name }); },
  async eval(c, log) { const r = await rpc('eval', { code: c.code }); log.push(r); },
  async guide(c, log) { log.push(await rpc('guide', {})); },
  async report(c, log) { log.push(await rpc('report', {})); },
  async logs(c, log) { log.push(await rpc('logs', {})); },
  async tip(c, log) { log.push(await rpc('tip', {})); },
  async followWire(c, log) {
    const max = c.max || 12;
    for (let i = 0; i < max; i++) {
      const g = await rpc('guide', {});
      const sid = g.step?.id || '';
      if (!sid.startsWith('wire:')) break;
      const [, leadId, port] = sid.split(':');
      const state = await rpc('eval', { code: `return window.BenchGame.state.leads[${JSON.stringify(leadId)}]` });
      if (state === port) break;
      await macros.lead({ id: leadId, port }, log);
      if (c.shotEach) await rpc('shot', { name: c.shotEach + '-' + i });
    }
    log.push((await rpc('guide', {})).title);
  },
  async typeField(c, log) {
    const sel = `dialog[open] [data-field="${c.field}"]`;
    const loc = (await rpc('visible', { selector: sel })) ? sel : `dialog.report-reader [data-field="${c.field}"]`;
    await rpc('shot', {});
  },
  async fill(c, log) {
    for (const [field, text] of Object.entries(c.fields)) {
      const sel = `dialog.report-reader[open] [data-field="${field}"]`;
      await rpc('click', { selector: sel, timeout: 3000 });
      await rpc('key', { key: 'Control+a' });
      await rpc('type', { text: String(text) });
      await rpc('key', { key: 'Tab' });
      await sleep(60);
    }
    const check = await rpc('eval', { code: `const o={};document.querySelectorAll('dialog.report-reader[open] [data-field]').forEach(e=>{if(e.value)o[e.dataset.field]=e.value});return o` });
    log.push({ filled: c.fields, now: check });
  },
  async followLead(c, log) {
    const max = c.max || 12;
    for (let i = 0; i < max; i++) {
      const g = await rpc('guide', {});
      const st = g.step || {};
      const au = st.automation;
      if (!au || au.type !== 'lead') break;
      if (au.port) await macros.lead({ id: au.id, port: au.port }, log);
      else {
        // unplug: in overview click the plug so the lead picker (not the patch picker) handles it
        await rpc('eval', { code: `window.BenchGame.focus('home');return 1` }); await rpc('settle'); await sleep(350);
        let w = await worldOf({ kind: 'lead', id: au.id });
        let p = w && await rpc('project', { world: w });
        if (!p || p.x < 30 || p.x > 1040 || p.y < 50 || p.y > 800) {
          await rpc('click', { selector: '.lab-guide [data-locate]' }); await sleep(250);
          await rpc('click', { selector: '.lab-guide [data-locate]' }); await rpc('settle'); await sleep(300);
          w = await worldOf({ kind: 'lead', id: au.id }); p = w && await rpc('project', { world: w });
        }
        await rpc('mouse', { x: p.x, y: p.y, action: 'click', steps: 1, delay: 30 }); await sleep(180);
        for (let k = 0; k < 3; k++) {
          await rpc('mouse', { x: c.dropX ?? 330, y: c.dropY ?? 742, action: 'move', steps: 6 }); await sleep(120);
          const heldNow = await rpc('eval', { code: 'return window.BenchGame.leads.held' });
          if (heldNow) { await rpc('mouse', { x: c.dropX ?? 330, y: c.dropY ?? 742, action: 'click', steps: 1, delay: 30 }); await sleep(200); }
          const now = await rpc('eval', { code: `return window.BenchGame.state.leads[${JSON.stringify(au.id)}]` });
          log.push({ unplug: au.id, heldNow, now });
          if (!now) break;
        }
        await rpc('settle'); await sleep(300);
      }
    }
    log.push((await rpc('guide', {})).title);
  },
  async followPatch(c, log) {
    const max = c.max || 16;
    for (let i = 0; i < max; i++) {
      const g = await rpc('guide', {});
      const st = g.step || {};
      const a = st.anchor || {};
      if (!a.patch || !a.id || !st.secondary?.id) break;
      if (st.id.includes(':off:')) await macros.unpatch({ a: a.id, b: st.secondary.id, end: c.end || 'b' }, log);
      else await macros.patch({ a: a.id, b: st.secondary.id }, log);
      if (c.shotEach) await rpc('shot', { name: c.shotEach + '-' + i });
    }
    log.push((await rpc('guide', {})).title);
  },
  async close(c, log) { await rpc('close', {}); },
};
socket.on('connect', async () => {
  for (const c of cmds) {
    const logs = [];
    try {
      if (macros[c.cmd]) await macros[c.cmd](c, logs);
      else { const { cmd, ...rest } = c; logs.push(await rpc(cmd, rest)); }
    } catch (e) { logs.push({ ERROR: String(e.message || e).slice(0, 600) }); }
    if (!quiet) console.log('[' + c.cmd + (c.name ? ' ' + c.name : c.id ? ' ' + c.id : c.key ? ' ' + c.key : c.station ? ' ' + c.station : '') + '] ' + JSON.stringify(logs.length === 1 ? logs[0] : logs));
  }
  socket.end(); setTimeout(() => process.exit(0), 50);
});
socket.on('error', e => { console.error('socket error', e.message); process.exit(1); });