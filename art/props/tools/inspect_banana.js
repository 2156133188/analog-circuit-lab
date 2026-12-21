const fs = require("fs");
const d = __dirname + "/../../../apps/lab-next/public/assets/props/leads/";
for (const f of ["LEAD_BANANA_BLUE.glb", "LEAD_BANANA_GRAY.glb", "LEAD_BANANA_YELLOW.glb"]) {
  const b = fs.readFileSync(d + f);
  const len = b.readUInt32LE(12);
  const j = JSON.parse(b.slice(20, 20 + len).toString());
  const mats = (j.materials || []).map(m => [
    m.name,
    (m.pbrMetallicRoughness.baseColorFactor || []).map(x => x.toFixed(2)).join(",")
  ]);
  console.log(f, JSON.stringify(mats));
}
