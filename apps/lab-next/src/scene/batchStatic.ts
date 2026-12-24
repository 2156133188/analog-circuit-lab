/**
 * 静态场景批次合并（性能优化）：
 * 把 lab.glb 中共享材质、顶点属性布局一致的静态网格合并为少量 draw call，
 * 避免上千个独立 mesh 每帧提交（原程序化场景 7000+ drawables 造成严重卡顿）。
 * 只处理环境模型；不处理携带 userData.kind 的交互节点、透明材质、蒙皮/实例化/变形网格。
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface BatchStats {
  before: number;
  after: number;
  mergedGroups: number;
  skipped: number;
}

interface Bucket {
  material: THREE.Material;
  meshes: THREE.Mesh[];
}

function signature(mesh: THREE.Mesh): string | null {
  const geo = mesh.geometry as THREE.BufferGeometry;
  if (!geo?.attributes?.position) return null;
  const attrs = Object.keys(geo.attributes).sort().join(',');
  return `${attrs}|${geo.index ? 'indexed' : 'plain'}`;
}

export function batchStaticMeshes(root: THREE.Object3D): BatchStats {
  root.updateMatrixWorld(true);
  const invRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map<string, Bucket>();
  let before = 0;
  let skipped = 0;

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    before += 1;
    const mat = mesh.material as THREE.Material | THREE.Material[];
    const geo = mesh.geometry as THREE.BufferGeometry;
    if (
      !mesh.visible ||
      mesh.userData?.kind ||
      Array.isArray(mat) ||
      mat.transparent ||
      mat.depthWrite === false ||
      (mesh as unknown as { isSkinnedMesh?: boolean }).isSkinnedMesh ||
      (mesh as unknown as { isInstancedMesh?: boolean }).isInstancedMesh ||
      geo.morphAttributes?.position?.length ||
      mesh.children.length > 0
    ) {
      skipped += 1;
      return;
    }
    const sig = signature(mesh);
    if (!sig) {
      skipped += 1;
      return;
    }
    const material = mat as THREE.Material;
    const key = `${material.uuid}|${sig}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { material, meshes: [] };
      buckets.set(key, bucket);
    }
    bucket.meshes.push(mesh);
  });

  let mergedGroups = 0;
  const added: THREE.Mesh[] = [];
  const removals: THREE.Mesh[] = [];

  for (const bucket of buckets.values()) {
    if (bucket.meshes.length < 2) continue;
    const parts: THREE.BufferGeometry[] = [];
    for (const mesh of bucket.meshes) {
      const g = mesh.geometry.clone();
      const local = new THREE.Matrix4().multiplyMatrices(invRoot, mesh.matrixWorld);
      g.applyMatrix4(local);
      parts.push(g);
    }
    const merged = mergeGeometries(parts, false);
    for (const p of parts) p.dispose();
    if (!merged) {
      skipped += bucket.meshes.length;
      continue;
    }
    merged.computeBoundingBox();
    merged.computeBoundingSphere();
    const out = new THREE.Mesh(merged, bucket.material);
    out.name = `batch-${mergedGroups}`;
    out.castShadow = false;
    out.receiveShadow = false;
    out.matrixAutoUpdate = false;
    out.userData = { staticBatch: true };
    added.push(out);
    removals.push(...bucket.meshes);
    mergedGroups += 1;
  }

  for (const mesh of removals) mesh.removeFromParent();
  for (const out of added) root.add(out);

  return { before, after: before - removals.length + added.length, mergedGroups, skipped };
}