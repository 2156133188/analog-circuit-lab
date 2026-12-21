const fs = require("fs");
const path = require("path");
const repo = path.resolve(__dirname, "../../..");
const oldDir = path.join(repo, "apps/lab3d/game/assets/boards");
const r2Dir = path.join(repo, "apps/lab-next/public/assets/props/boards");
const glbJson = (p) => {
  const b = fs.readFileSync(p);
  const len = b.readUInt32LE(12);
  return JSON.parse(b.slice(20, 20 + len).toString("utf8"));
};
const list = (dir, label) => {
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".glb")).sort()) {
    const j = glbJson(path.join(dir, f));
    const anchors = (j.nodes || []).filter(n => n.name.startsWith("BOARD_")).map(n => n.name);
    console.log(label, f, "nodes", j.nodes.length, "meshes", (j.meshes || []).length, "root", anchors.join(","));
  }
};
list(oldDir, "OLD");
list(r2Dir, "R2 ");
