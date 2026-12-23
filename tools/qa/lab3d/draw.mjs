// Draw polylines on a report sketch pad via real pointer events.
// Usage: node draw.mjs '<json:'{"field":"2","strokes":[[[x,y],...],...]}'>'   (coords in svg viewBox units)
import net from 'node:net';
const port = Number(process.env.LAB_PORT || 8790);
const spec = JSON.parse(process.argv[2]);
const socket = net.connect(port, '127.0.0.1');
let buf = '', nextId = 1; const waiting = new Map();
socket.on('data', chunk => { buf += chunk.toString('utf8'); let i; while ((i = buf.indexOf('\n')) >= 0) { const line = buf.slice(0, i); buf = buf.slice(i + 1); const msg = JSON.parse(line); const w = waiting.get(msg._id); waiting.delete(msg._id); if (w) msg.error ? w.reject(new Error(msg.error)) : w.resolve(msg.result); } });
const rpc = (cmd, args = {}) => { const id = nextId++; return new Promise((res, rej) => { waiting.set(id, { resolve: res, reject: rej }); socket.write(JSON.stringify({ ...args, cmd, _id: id }) + '\n'); }); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const info = await rpc('eval', { code: `const d=document.querySelector('dialog.report-reader[open]');const s=d.querySelector('[data-field="${spec.field}"]');s.scrollIntoView({block:'center'});const r=s.getBoundingClientRect();return {r:[r.x,r.y,r.width,r.height],vb:s.getAttribute('viewBox'),kids:s.children.length}` });
await sleep(350);
const info2 = await rpc('eval', { code: `const d=document.querySelector('dialog.report-reader[open]');const s=d.querySelector('[data-field="${spec.field}"]');const r=s.getBoundingClientRect();return {r:[r.x,r.y,r.width,r.height]}` });
const [rx, ry, rw, rh] = info2.r; const vb = (info.vb || '0 0 508 250').split(' ').map(Number);
const toPx = ([x, y]) => [rx + (x - vb[0]) / vb[2] * rw, ry + (y - vb[1]) / vb[3] * rh];
for (const stroke of spec.strokes) {
  const pts = stroke.map(toPx);
  await rpc('mouse', { x: pts[0][0], y: pts[0][1], action: 'move', steps: 1 }); await sleep(30);
  await rpc('mouse', { x: pts[0][0], y: pts[0][1], action: 'down', steps: 1 }); await sleep(30);
  for (let i = 1; i < pts.length; i++) { await rpc('mouse', { x: pts[i][0], y: pts[i][1], action: 'move', steps: 3 }); await sleep(12); }
  await rpc('mouse', { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1], action: 'up', steps: 1 }); await sleep(60);
}
const check = await rpc('eval', { code: `const v=window.BenchGame.report.values;const s=v['${spec.page || 0}:${spec.field}'];return {strokes:Array.isArray(s)?s.length:0,points:Array.isArray(s)?s.map(a=>a.length):null}` });
console.log(JSON.stringify(check));
socket.end(); setTimeout(() => process.exit(0), 50);