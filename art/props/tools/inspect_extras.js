const fs = require("fs");
const path = require("path");
const repo = path.resolve(__dirname, "../../..");
const dir = path.join(repo, "apps/lab-next/public/assets/props");
const targets = process.argv.slice(2);
for (const f of targets) {
  const p = path.join(dir, f);
  const b = fs.readFileSync(p);
  const len = b.readUInt32LE(12);
  const j = JSON.parse(b.slice(20, 20 + len).toString("utf8"));
  const extrasKeys = new Set();
  const samples = [];
  for (const n of j.nodes || []) {
    for (const k of Object.keys(n.extras || {})) extrasKeys.add(k);
    if (Object.keys(n.extras || {}).length) samples.push(n.name + ":" + JSON.stringify(n.extras));
  }
  console.log("==", f, b.length, "B nodes", (j.nodes || []).length, "meshes", (j.meshes || []).length, "ext", (j.extensionsUsed || []).join(","));
  console.log("  extrasKeys:", [...extrasKeys].join(","));
  console.log("  sample:", samples.slice(0, 6).join(" | "));
}
