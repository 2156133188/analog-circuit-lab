const fs = require("fs");
const path = require("path");
const repo = path.resolve(__dirname, "../../..");
const dir = path.join(repo, "apps/lab-next/public/assets/props");
const target = process.argv[2]; // optional subdir filter
function walk(d) {
  const out = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.name.endsWith(".glb")) out.push(p);
  }
  return out;
}
const rows = [];
for (const p of walk(dir)) {
  if (target && !p.includes(target)) continue;
  const b = fs.readFileSync(p);
  const len = b.readUInt32LE(12);
  const j = JSON.parse(b.slice(20, 20 + len).toString("utf8"));
  const extrasKeys = new Set();
  for (const n of j.nodes || []) for (const k of Object.keys(n.extras || {})) extrasKeys.add(k);
  rows.push({
    file: path.relative(dir, p).replace(/\\/g, "/"),
    bytes: b.length,
    nodes: (j.nodes || []).length,
    meshes: (j.meshes || []).length,
    ext: j.extensionsUsed || [],
    extrasKeys: [...extrasKeys],
  });
}
console.log(JSON.stringify(rows, null, 1));
