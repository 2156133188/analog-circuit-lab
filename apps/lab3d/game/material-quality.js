import * as THREE from 'three';

const styledByUuid = new Map();
const trackedRoots = new Map(); // root -> { assetId, entries: [{ mesh, original, baked }] }

const PROTECTED_MAT_RE = /lcd|greenblack|玻璃|glass|led|indicator|emissive|screen|display|scale|dial|needle|pointer/i;
const SHELL_LIGHT_RE = /^(shell|face|bezel|casing|housing|enclosure|ivory|cream|offwhite|white)(?:_front_tex)?$/i;

let currentQuality = 'high';
let bakeManifestPromise = null;
let bakeAssets = null; // { manifest, textures: Map<string, THREE.Texture> }
const bakedMaterials = new Map(); // cacheKey -> THREE.Material

function isProtectedNode(node, keepRoots) {
  if (node.userData.pickOnly) return true;
  if (keepRoots) {
    for (let n = node; n; n = n.parent) {
      if (keepRoots.has(n)) return true;
    }
  }
  return false;
}

function isProtectedMaterial(mat) {
  if (!mat) return true;
  if (mat.toneMapped === false) return true;
  if (mat.map?.isCanvasTexture) return true;
  if (mat.transparent || (typeof mat.opacity === 'number' && mat.opacity < 0.99)) return true;
  if (mat.emissive && mat.emissive.getHex() !== 0) return true;
  if (PROTECTED_MAT_RE.test(mat.name || '')) return true;
  return false;
}

function styleMaterial(mat, scope) {
  const cacheKey = `${scope}:${mat.uuid}`;
  if (styledByUuid.has(cacheKey)) return styledByUuid.get(cacheKey);
  const name = mat.name || '';

  if (scope === 'room') {
    if (/opal diffuser/i.test(name)) {
      mat.color?.setHex(0xf4f8ff);
      if (mat.emissive) {
        mat.emissive.setHex(0xf2f7ff);
        mat.emissiveIntensity = 1.15;
      }
      mat.needsUpdate = true;
      styledByUuid.set(cacheKey, mat);
      return mat;
    }
    if (isProtectedMaterial(mat)) {
      styledByUuid.set(cacheKey, mat);
      return mat;
    }
    if (/卷帘|blinds/i.test(name) && !mat.map) {
      mat.color?.setHex(0xe5ecf2);
      mat.roughness = 0.85;
      mat.needsUpdate = true;
    } else if (/黑板\s*·\s*铝边/.test(name) && !mat.map) {
      mat.color?.setHex(0x9aa7ad);
      mat.roughness = 0.34;
      mat.metalness = 0.68;
      mat.needsUpdate = true;
    } else if (/印刷纸|便笺/.test(name) && !mat.map) {
      mat.color?.setHex(0xf4f7fa);
      mat.needsUpdate = true;
    }
    styledByUuid.set(cacheKey, mat);
    return mat;
  }

  if (scope === 'chalk') {
    if (!mat.isMeshStandardMaterial) {
      styledByUuid.set(cacheKey, mat);
      return mat;
    }
    mat.color.lerp(new THREE.Color(0xffffff), 0.28);
    mat.metalness = 0;
    mat.roughness = 0.88;
    mat.emissive.copy(mat.color);
    mat.emissiveIntensity = 0.24;
    if (mat.map) {
      mat.map.anisotropy = Math.max(mat.map.anisotropy || 1, 8);
      mat.map.generateMipmaps = true;
      mat.map.needsUpdate = true;
    }
    mat.needsUpdate = true;
    styledByUuid.set(cacheKey, mat);
    return mat;
  }

  if (scope === 'instrument') {
    if (isProtectedMaterial(mat)) {
      styledByUuid.set(cacheKey, mat);
      return mat;
    }
    if (mat.isMeshStandardMaterial) {
      if (mat.metalness < 0.2 && SHELL_LIGHT_RE.test(name)) {
        mat.color.setHex(mat.map ? 0xffffff : /shell|casing|housing|enclosure/i.test(name) ? 0xe2e2e2 : 0xebebeb);
        mat.roughness = THREE.MathUtils.clamp(
          mat.roughness,
          mat.map ? 0.40 : 0.48,
          mat.map ? 0.50 : 0.58
        );
        mat.needsUpdate = true;
      } else if (mat.metalness >= 0.65) {
        mat.roughness = THREE.MathUtils.clamp(mat.roughness, 0.26, 0.38);
        mat.needsUpdate = true;
      }
    }
  }

  styledByUuid.set(cacheKey, mat);
  return mat;
}

/**
 * Calibrate static materials BEFORE batchRigid() so shared material UUIDs stay intact.
 */
export function applyLabMaterialStyle(root, scope = 'instrument', keepRoots = null) {
  if (!root) return;
  const toRemove = [];
  root.traverse(node => {
    if (!node.isMesh || isProtectedNode(node, keepRoots)) return;
    const mats = Array.isArray(node.material) ? node.material : [node.material];
    for (const mat of mats) {
      if (!mat) continue;
      if (scope === 'room' && /半擦掉的粉笔痕/.test(mat.name || '')) {
        toRemove.push(node);
        continue;
      }
      if (scope === 'room' && /磨砂黑板/.test(mat.name || '')) {
        mat.map = null;
        mat.roughnessMap = null;
        mat.bumpMap = null;
        mat.normalMap = null;
        mat.color?.setHex(0x163829);
        mat.metalness = 0;
        mat.roughness = 0.90;
        mat.envMapIntensity = 0.04;
        mat.needsUpdate = true;
        continue;
      }
      styleMaterial(mat, scope);
    }
  });
  for (const node of toRemove) {
    node.removeFromParent();
    node.geometry?.dispose?.();
  }
}

function loadTexture(url, colorSpace, maxAniso) {
  return new Promise((resolve, reject) => {
    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      tex => {
        tex.flipY = false;
        tex.channel = 1;
        tex.colorSpace = colorSpace;
        tex.anisotropy = Math.min(4, maxAniso || 4);
        tex.generateMipmaps = true;
        tex.needsUpdate = true;
        resolve(tex);
      },
      undefined,
      reject
    );
  });
}

export function ensureLowBakesLoaded(maxAniso = 4) {
  if (bakeAssets) return Promise.resolve(bakeAssets);
  if (bakeManifestPromise) return bakeManifestPromise;
  bakeManifestPromise = (async () => {
    try {
      const resp = await fetch('game/assets/classroom/baked/manifest.json?v=bake-4', { cache: 'no-cache' });
      if (!resp.ok) throw new Error('Classroom bake manifest could not be loaded');
      const manifest = await resp.json();
      if (manifest.version !== 4) throw new Error('Classroom bake manifest does not match the UV layout');
      const textures = new Map();
      const jobs = [];
      for (const [key, entry] of Object.entries(manifest.textures || {})) {
        const cs = entry.colorSpace === 'srgb' ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        jobs.push(
          loadTexture(`game/assets/classroom/baked/${entry.file}?v=${manifest.version || 1}`, cs, maxAniso)
            .then(tex => textures.set(key, tex))
        );
      }
      await Promise.all(jobs);
      bakeAssets = { manifest, textures };
      return bakeAssets;
    } catch {
      bakeManifestPromise = null;
      return null;
    }
  })();
  return bakeManifestPromise;
}

function getBakedVariant(original, role) {
  if (!bakeAssets) return null;
  const cacheKey = `${role}:${original.uuid}`;
  if (bakedMaterials.has(cacheKey)) return bakedMaterials.get(cacheKey);

  let mat = null;
  if (role === 'room' && bakeAssets.textures.has('room_baked')) {
    mat = new THREE.MeshBasicMaterial({
      map: bakeAssets.textures.get('room_baked'),
      toneMapped: false
    });
    mat.name = `${original.name || 'room'} [low-baked]`;
    mat.userData._sharedBake = true;
  } else if (role === 'desk' && bakeAssets.textures.has('desk_ao')) {
    mat = original.clone();
    mat.aoMap = bakeAssets.textures.get('desk_ao');
    mat.aoMapIntensity = 0.50;
    mat.name = `${original.name || 'desk'} [low-ao]`;
    mat.userData._sharedBake = true;
  }
  if (mat) bakedMaterials.set(cacheKey, mat);
  return mat;
}

/**
 * Register a post-batch root so low/medium/high switching can swap baked vs PBR materials cleanly.
 */
export function registerBakedAsset(root, assetId) {
  if (!root) return;
  const entries = [];
  root.traverse(node => {
    if (!node.isMesh || !node.geometry?.attributes?.uv1 || Array.isArray(node.material)) return;
    const role = node.userData.classroomBakeRole;
    if (role !== 'room' && role !== 'desk') return;
    entries.push({ mesh: node, original: node.material, role });
  });
  if (!entries.length) return;
  trackedRoots.set(root, { assetId, entries });
  if (currentQuality === 'low' && bakeAssets) {
    applyEntries(entries, 'low');
  }
}

function applyEntries(entries, tier) {
  let changed = false;
  for (const entry of entries) {
    if (tier === 'low' && bakeAssets) {
      const baked = getBakedVariant(entry.original, entry.role);
      if (baked && entry.mesh.material !== baked) {
        entry.mesh.material = baked;
        changed = true;
      }
    } else if (entry.mesh.material !== entry.original) {
      entry.mesh.material = entry.original;
      changed = true;
    }
  }
  return changed;
}

export function applyMaterialQuality(tier, onReady, maxAniso = 4) {
  currentQuality = tier;
  if (tier === 'low') {
    if (bakeAssets) {
      let changed = false;
      for (const { entries } of trackedRoots.values()) {
        if (applyEntries(entries, 'low')) changed = true;
      }
      if (changed) onReady?.();
    } else {
      void ensureLowBakesLoaded(maxAniso).then(loaded => {
        if (!loaded || currentQuality !== 'low') return;
        let changed = false;
        for (const { entries } of trackedRoots.values()) {
          if (applyEntries(entries, 'low')) changed = true;
        }
        if (changed) onReady?.();
      });
    }
    return;
  }
  let changed = false;
  for (const { entries } of trackedRoots.values()) {
    if (applyEntries(entries, tier)) changed = true;
  }
  if (changed) onReady?.();
}

export function releaseAssetRoot(root) {
  trackedRoots.delete(root);
}

export function isSharedBakedMaterial(mat) {
  return Boolean(mat?.userData?._sharedBake);
}
