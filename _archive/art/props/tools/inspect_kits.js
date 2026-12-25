const fs = require("fs");
const path = require("path");
const repo = path.resolve(__dirname, "../../..");
const kitsDir = path.join(repo, "apps/lab3d/game/assets/real-case/kits");
for (const k of ["01", "02", "05", "08", "09"]) {
  const j = JSON.parse(fs.readFileSync(path.join(kitsDir, k + ".json"), "utf8"));
  console.log(k, (j.components || []).map(c => `${c.ref}:${c.component_type}`).join(", "));
}
