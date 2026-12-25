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
const pairs = [
  ["BOARD_01.glb", "r2-01.glb"], ["BOARD_02.glb", "r2-02.glb"],
  ["BOARD_05.glb", "r2-05.glb"], ["BOARD_08.glb", "r2-08.glb"],
  ["BOARD_09.glb", "r2-09.glb"],
];
for (const [o, r] of pairs) {
  const jo = glbJson(path.join(oldDir, o));
  const jr = glbJson(path.join(r2Dir, r));
  const no = new Set(jo.nodes.map(n => n.name));
  const nr = new Set(jr.nodes.map(n => n.name));
  const missing = [...nr].filter(x => !no.has(x));
  const extra = [...no].filter(x => !nr.has(x));
  console.log(o, "vs", r, "| nodes", jo.nodes.length, jr.nodes.length,
    "| missing-in-old", missing.length, "| extra-in-old", extra.length,
    missing.length ? "MISSING:" + missing.join(",") : "", extra.length ? "EXTRA:" + extra.join(",") : "");
}
