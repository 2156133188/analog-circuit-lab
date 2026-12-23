import fs from 'node:fs';
const dir = 'apps/lab3d/game/assets/course-documents/';
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : ['01', '02', '05', '08', '09']) {
  for (const f of ['report-1.svg', 'report-2.svg']) {
    const s = fs.readFileSync(dir + id + '/' + f, 'utf8');
    const items = [];
    for (const m of s.matchAll(/<text([^>]*)>([\s\S]*?)<\/text>/g)) {
      const attrs = m[1];
      const t = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      if (!t) continue;
      let x = Number((attrs.match(/\bx="([^"]+)"/) || [])[1]);
      let y = Number((attrs.match(/\by="([^"]+)"/) || [])[1]);
      const tr = attrs.match(/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/);
      if (tr) { x = Number(tr[1]); y = Number(tr[2]); }
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      items.push({ x, y, t });
    }
    items.sort((a, b) => a.y - b.y || a.x - b.x);
    console.log('=== ' + id + ' ' + f);
    let line = [], ly = null, out = '';
    for (const o of items) {
      if (ly === null || Math.abs(o.y - ly) > 6) { if (line.length) out += line.join(' | ') + '\n'; line = []; ly = o.y; }
      line.push(o.x.toFixed(0) + ':' + o.t);
    }
    if (line.length) out += line.join(' | ') + '\n';
    console.log(out);
  }
}