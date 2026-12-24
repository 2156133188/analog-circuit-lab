// Dump concise summary for all runtime GLBs under apps/lab3d/game/assets
import fs from 'node:fs';
import path from 'node:path';
import { summarize } from './inspect-glb.mjs';

const root = 'apps/lab3d/game/assets';
const files = [];
function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (ent.name.toLowerCase().endsWith('.glb')) files.push(p);
  }
}
walk(root);
files.sort();
const filter = process.argv.slice(2);
const base = 1024 * 1024;
for (const f of files) {
  if (filter.length && !filter.some(k => f.toLowerCase().includes(k.toLowerCase()))) continue;
  const s = summarize(f);
  const ext = s.extensionsUsed.join(',') || '-';
  const maxImg = s.images.reduce((m, i) => Math.max(m, i.w, i.h), 0);
  console.log(`${(s.bytes / base).toFixed(2).padStart(7)}MB  ${String(s.totalTris).padStart(8)}t  ${String(s.nodes.length).padStart(4)}n  img=${String(s.images.length).padStart(2)} max=${String(maxImg).padStart(4)}  [${ext}]  ${f.replace(root + path.sep, '')}`);
}
