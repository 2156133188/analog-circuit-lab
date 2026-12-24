import { readGlb } from './inspect-glb.mjs';
const files = process.argv.slice(2);
for (const f of files) {
  const { json } = readGlb(f);
  const acc = json.accessors || [];
  const mt = (json.meshes || []).map(m => m.primitives.reduce((a, p) => a + (p.indices != null ? acc[p.indices].count / 3 : acc[p.attributes.POSITION].count / 3), 0));
  const arr = (json.nodes || []).filter(n => n.mesh != null).map(n => [Math.round(mt[n.mesh]), n.name || '', json.meshes[n.mesh].name, n.mesh]);
  arr.sort((a, b) => b[0] - a[0]);
  const sum = arr.reduce((a, x) => a + x[0], 0);
  console.log('===', f, 'meshnodes', arr.length, 'tris', sum);
  console.log('  top:', arr.slice(0, 8).map(x => `${x[0]}:${x[1]}`).join(' | '));
  console.log('  <100tris:', arr.filter(x => x[0] < 100).length, '100-500:', arr.filter(x => x[0] >= 100 && x[0] < 500).length, '500-2000:', arr.filter(x => x[0] >= 500 && x[0] < 2000).length);
  const dupMeshes = arr.length - new Set(arr.map(x => x[3])).size;
  console.log('  nodes sharing meshes:', dupMeshes);
}
