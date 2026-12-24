// Inspect GLB structure: nodes, meshes (triangles), images (dimensions), extensions.
import fs from 'node:fs';
import path from 'node:path';

export function readGlb(file) {
  const buf = fs.readFileSync(file);
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('not GLB: ' + file);
  const version = buf.readUInt32LE(4);
  const total = buf.readUInt32LE(8);
  let off = 12, json = null, bin = null;
  while (off < total) {
    const len = buf.readUInt32LE(off), type = buf.readUInt32LE(off + 4);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(data.toString('utf8'));
    else if (type === 0x004e4942) bin = data;
    off += 8 + len + ((4 - (len % 4)) % 4);
  }
  return { json, bin, bytes: buf.length, version };
}

export function imageDims(buf, mime) {
  if (!buf) return null;
  if (mime === 'image/png' || (buf[0] === 0x89 && buf[1] === 0x50)) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), type: 'png' };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let p = 2;
    while (p < buf.length) {
      if (buf[p] !== 0xff) { p++; continue; }
      const m = buf[p + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        return { w: buf.readUInt16BE(p + 7), h: buf.readUInt16BE(p + 5), type: 'jpeg' };
      }
      const len = buf.readUInt16BE(p + 2);
      p += 2 + len;
    }
    return { w: 0, h: 0, type: 'jpeg' };
  }
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46) {
    const fourcc = buf.toString('ascii', 8, 12);
    if (fourcc === 'WEBP') {
      if (buf.toString('ascii', 12, 16) === 'VP8X') return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3), type: 'webp' };
      if (buf.toString('ascii', 12, 16) === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff, type: 'webp' };
      if (buf.toString('ascii', 12, 16) === 'VP8L') {
        const b0 = buf[21], b1 = buf[22], b2 = buf[23], b3 = buf[24];
        return { w: 1 + (((b1 & 0x3f) << 8) | b0), h: 1 + (((b3 & 0xf) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)), type: 'webp' };
      }
    }
  }
  return { w: 0, h: 0, type: mime || 'unknown' };
}

export function summarize(file) {
  const { json, bin, bytes } = readGlb(file);
  const nodes = json.nodes || [];
  const meshes = json.meshes || [];
  const accessors = json.accessors || [];
  const images = json.images || [];
  const bufferViews = json.bufferViews || [];
  let tris = 0;
  const meshInfo = [];
  for (const mesh of meshes) {
    let mt = 0;
    for (const p of mesh.primitives || []) {
      if (p.indices != null) mt += accessors[p.indices].count / 3;
      else if (p.attributes?.POSITION != null) mt += accessors[p.attributes.POSITION].count / 3;
    }
    mt = Math.round(mt);
    tris += mt;
    meshInfo.push({ name: mesh.name, tris: mt, prims: (mesh.primitives || []).length });
  }
  const imgInfo = images.map((im, i) => {
    const bv = bufferViews[im.bufferView];
    const data = bv ? bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength) : null;
    const d = imageDims(data, im.mimeType);
    return { index: i, name: im.name || '', mime: im.mimeType, bytes: bv?.byteLength || 0, ...d };
  });
  const nodeNames = nodes.map((n, i) => ({ i, name: n.name || '', mesh: n.mesh, children: n.children || [], station: n.extras?.station, gameKey: n.extras?.gameKey, extrasKeys: n.extras ? Object.keys(n.extras) : [] }));
  return {
    file, bytes, version: json.asset?.version, generator: json.asset?.generator,
    extensionsUsed: json.extensionsUsed || [], extensionsRequired: json.extensionsRequired || [],
    nodes: nodeNames, meshes: meshInfo, totalTris: tris, images: imgInfo,
    sceneRoots: json.scenes?.[json.scene ?? 0]?.nodes || [],
  };
}

if (process.argv[1] && process.argv[1].endsWith('inspect-glb.mjs')) {
  const args = process.argv.slice(2);
  const full = args.includes('--full');
  for (const f of args.filter(a => !a.startsWith('--'))) {
    const s = summarize(f);
    console.log('=== ' + path.basename(f) + ' ===');
    console.log(`bytes=${s.bytes} tris=${s.totalTris} meshes=${s.meshes.length} nodes=${s.nodes.length} images=${s.images.length}`);
    console.log('extensionsUsed:', s.extensionsUsed.join(', ') || '(none)', '| required:', s.extensionsRequired.join(', ') || '(none)');
    console.log('images:', s.images.map(i => `${i.name||i.index}:${i.w}x${i.h}:${i.type}:${(i.bytes/1024/1024).toFixed(2)}MB`).join(' | '));
    if (full) {
      console.log('--- nodes ---');
      for (const n of s.nodes) {
        console.log(`${n.i}\t${n.name}\tmesh=${n.mesh ?? '-'}\tstation=${n.station ?? '-'}\tgameKey=${n.gameKey ?? '-'}\textras=[${n.extrasKeys.join(',')}]\tchildren=${n.children.join(',')}`);
      }
      console.log('--- meshes ---');
      for (const m of s.meshes) console.log(`${m.name}\t${m.tris}\tprims=${m.prims}`);
      console.log('--- sceneRoots ---', s.sceneRoots.join(','));
    }
  }
}
