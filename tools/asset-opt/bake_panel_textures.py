"""Bake planar 3D instrument markings from main into crisp high-res glTF textures.

Reads unmodified source markings from git `main`, applies baked textures & UV
mapping onto the P1 geometry-optimized baseline (`c32b61b`), removes the baked
planar Z-fighting 3D text triangles/nodes, and repacks with lossless Meshopt.

Run: python tools/asset-opt/bake_panel_textures.py
"""

import argparse
import copy
import ctypes
import io
import json
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from meshopt_pack import COMP_SIZE, TYPE_COMPONENTS, lib_read, pack, read_glb, write_glb

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / 'apps/lab3d/game/assets'
MESHOPT = 'EXT_meshopt_compression'
DTYPES = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
TARGETS = (
    'analog-v2/trainer.glb',
    'instruments/AFG-2005.glb',
    'instruments/GDS-1102A-U.glb',
    'classroom/INS_AC_MILLIVOLT.glb',
    'bench.glb',
)
P1_BASE_REF = 'c32b61b'


def decoded_view(view, binary):
    ext = view.get('extensions', {}).get(MESHOPT)
    if ext is None:
        offset = view.get('byteOffset', 0)
        return binary[offset:offset + view['byteLength']]
    offset, length = ext.get('byteOffset', 0), ext['byteLength']
    count, stride = ext['count'], ext['byteStride']
    output = ctypes.create_string_buffer(count * stride)
    bridge = lib_read()
    decoder = getattr(bridge, {
        'ATTRIBUTES': 'decodeVertexBuffer',
        'TRIANGLES': 'decodeIndexBuffer',
        'INDICES': 'decodeIndexSequence',
    }[ext['mode']])
    decoder.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_size_t,
                        ctypes.c_void_p, ctypes.c_size_t]
    decoder.restype = ctypes.c_int
    if decoder(output, count, stride, binary[offset:offset + length], length):
        raise ValueError(f'Meshopt decode failed: {ext}')
    filter_name = ext.get('filter', 'NONE')
    if filter_name != 'NONE':
        decode_filter = getattr(bridge, {
            'EXPONENTIAL': 'decodeFilterExp',
            'OCTAHEDRAL': 'decodeFilterOct',
            'QUATERNION': 'decodeFilterQuat',
        }[filter_name])
        decode_filter.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_size_t]
        decode_filter.restype = None
        decode_filter(output, count, stride)
    return output.raw


def linear_to_srgb(c):
    c = np.clip(c, 0.0, 1.0)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(c, 1.0 / 2.4) - 0.055)


def mat_linear_rgb(mat):
    bc = mat.get('pbrMetallicRoughness', {}).get('baseColorFactor', [1.0, 1.0, 1.0, 1.0])
    return np.array(bc[:3], dtype=np.float32)


def node_world_mats(doc):
    n_count = len(doc['nodes'])
    parents = [-1] * n_count
    for i, nd in enumerate(doc['nodes']):
        for c in nd.get('children', []):
            parents[c] = i

    def local_mat(nd):
        if 'matrix' in nd:
            return np.array(nd['matrix'], dtype=np.float64).reshape(4, 4).T
        M = np.eye(4, dtype=np.float64)
        t = nd.get('translation', [0.0, 0.0, 0.0])
        r = nd.get('rotation', [0.0, 0.0, 0.0, 1.0])
        s = nd.get('scale', [1.0, 1.0, 1.0])
        x, y, z, w = r
        R = np.array([
            [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
            [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
            [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
        ], dtype=np.float64)
        M[:3, :3] = R * np.array(s, dtype=np.float64)[None, :]
        M[:3, 3] = t
        return M

    worlds = [None] * n_count

    def get_w(i):
        if worlds[i] is not None:
            return worlds[i]
        L = local_mat(doc['nodes'][i])
        worlds[i] = L if parents[i] < 0 else get_w(parents[i]) @ L
        return worlds[i]

    for i in range(n_count):
        get_w(i)
    return worlds


class Asset:
    def __init__(self, path):
        self.doc, binary = read_glb(path)
        self.views = [decoded_view(view, binary) for view in self.doc['bufferViews']]
        self.materials = self.doc['materials']

    def array(self, index):
        accessor = self.doc['accessors'][index]
        view = accessor['bufferView']
        component = accessor['componentType']
        width = TYPE_COMPONENTS[accessor['type']]
        size = COMP_SIZE[component]
        stride = self.doc['bufferViews'][view].get('byteStride', width * size)
        arr = np.ndarray((accessor['count'], width), dtype=DTYPES[component],
                         buffer=self.views[view], offset=accessor.get('byteOffset', 0),
                         strides=(stride, size))
        return np.array(arr, copy=True)

    def primitives(self, node):
        return self.doc['meshes'][node['mesh']]['primitives'] if 'mesh' in node else []

    def name(self, primitive):
        return self.materials[primitive['material']]['name']

    def triangles(self, primitive):
        points = self.array(primitive['attributes']['POSITION']).astype(np.float32)
        indices = self.array(primitive['indices']).reshape(-1, 3).astype(np.uint32)
        return points, indices

    def node(self, name):
        return next(node for node in self.doc['nodes'] if node['name'] == name)

    def node_index(self, name):
        return next(i for i, node in enumerate(self.doc['nodes']) if node['name'] == name)

    def material_index(self, name):
        return next(i for i, m in enumerate(self.materials) if m['name'] == name)


def git_asset(ref, relative, output):
    path = (ASSETS / relative).relative_to(ROOT).as_posix()
    with output.open('wb') as stream:
        subprocess.run(['git', 'show', f'{ref}:{path}'], cwd=ROOT, stdout=stream, check=True)


def tri_normals_centers(pts, idx):
    p0, p1, p2 = pts[idx[:, 0]], pts[idx[:, 1]], pts[idx[:, 2]]
    n = np.cross(p1 - p0, p2 - p0)
    area = 0.5 * np.linalg.norm(n, axis=1)
    safe = np.where(area > 1e-14, 2.0 * area, 1.0)
    n = n / safe[:, None]
    c = (p0 + p1 + p2) / 3.0
    return n, c, area


def downsample_palette_to_png(index_img_pil, palette_lin, ss, swatch_lin_list=None, swatch_h=0):
    """Downsample SSx supersampled palette-index image in linear light -> sRGB PNG bytes."""
    arr = np.asarray(index_img_pil, dtype=np.uint8)
    sh, sw = arr.shape
    h, w = sh // ss, sw // ss
    pal = np.asarray(palette_lin, dtype=np.float32)
    out_srgb = np.empty((h + swatch_h, w, 3), dtype=np.uint8)
    # Process in row chunks to keep peak memory tiny
    chunk = 128
    for y0 in range(0, h, chunk):
        y1 = min(h, y0 + chunk)
        sub = arr[y0 * ss:y1 * ss, :w * ss].reshape(y1 - y0, ss, w, ss)
        lin = pal[sub].mean(axis=(1, 3))
        out_srgb[y0:y1] = np.clip(np.round(linear_to_srgb(lin) * 255.0), 0, 255).astype(np.uint8)
    if swatch_h > 0 and swatch_lin_list:
        n_sw = len(swatch_lin_list)
        slot_w = w // n_sw
        for i, rgb_lin in enumerate(swatch_lin_list):
            rgb_srgb = np.clip(np.round(linear_to_srgb(np.asarray(rgb_lin, dtype=np.float32)) * 255.0), 0, 255).astype(np.uint8)
            x0 = i * slot_w
            x1 = w if i == n_sw - 1 else (i + 1) * slot_w
            out_srgb[h:h + swatch_h, x0:x1] = rgb_srgb
    buf = io.BytesIO()
    Image.fromarray(out_srgb, mode='RGB').save(buf, format='PNG', optimize=True)
    return buf.getvalue()


def rasterize_tris_palette(canvas_w, canvas_h, ss, bg_id, draw_batches):
    """Draw (palette_id, xy_tris_px_at_1x) batches onto an SSx L image."""
    img = Image.new('L', (canvas_w * ss, canvas_h * ss), int(bg_id))
    draw = ImageDraw.Draw(img)
    for pid, tris_2d in draw_batches:
        if len(tris_2d) == 0:
            continue
        scaled = (tris_2d * ss).tolist()
        fill = int(pid)
        for t in scaled:
            draw.polygon([(t[0][0], t[0][1]), (t[1][0], t[1][1]), (t[2][0], t[2][1])], fill=fill)
    return img


class EditableGlb:
    """In-memory editable uncompressed glTF model built from an Asset."""

    def __init__(self, asset):
        self.doc = copy.deepcopy(asset.doc)
        # Convert all existing bufferViews into standalone raw byte chunks
        self.bv_bytes = list(asset.views)
        # Strip Meshopt extensions from doc & bufferViews (we repack cleanly at the end)
        for bv in self.doc.get('bufferViews', []):
            bv.pop('extensions', None)
            bv['buffer'] = 0
            bv.pop('byteOffset', None)
            bv['byteLength'] = len(self.bv_bytes[self.doc['bufferViews'].index(bv)]) if False else bv['byteLength']
        for i, bv in enumerate(self.doc.get('bufferViews', [])):
            bv['byteLength'] = len(self.bv_bytes[i])
            # Ensure target is set properly for mesh accessors (needed by meshopt_pack)
        self.doc['buffers'] = [{'byteLength': 0}]
        for key in ('extensionsUsed', 'extensionsRequired'):
            if key in self.doc:
                self.doc[key] = [e for e in self.doc[key] if e != MESHOPT]
                if not self.doc[key]:
                    del self.doc[key]

    def read_accessor(self, acc_i):
        acc = self.doc['accessors'][acc_i]
        bv_i = acc['bufferView']
        comp = acc['componentType']
        width = TYPE_COMPONENTS[acc['type']]
        size = COMP_SIZE[comp]
        stride = self.doc['bufferViews'][bv_i].get('byteStride', width * size)
        arr = np.ndarray((acc['count'], width), dtype=DTYPES[comp],
                         buffer=self.bv_bytes[bv_i], offset=acc.get('byteOffset', 0),
                         strides=(stride, size))
        return np.array(arr, copy=True)

    def add_buffer_view(self, raw_bytes, target=None):
        bv_i = len(self.bv_bytes)
        self.bv_bytes.append(bytes(raw_bytes))
        bv = {'buffer': 0, 'byteLength': len(raw_bytes)}
        if target is not None:
            bv['target'] = target
        self.doc.setdefault('bufferViews', []).append(bv)
        return bv_i

    def add_accessor(self, arr, acc_type, comp_type, target, with_minmax=False):
        arr = np.ascontiguousarray(arr)
        bv_i = self.add_buffer_view(arr.tobytes(), target=target)
        acc = {
            'bufferView': bv_i,
            'componentType': comp_type,
            'count': int(arr.shape[0]),
            'type': acc_type,
        }
        if with_minmax and arr.shape[0] > 0:
            if acc_type == 'SCALAR':
                acc['min'] = [float(arr.min())] if comp_type == 5126 else [int(arr.min())]
                acc['max'] = [float(arr.max())] if comp_type == 5126 else [int(arr.max())]
            else:
                acc['min'] = [float(x) for x in arr.min(axis=0)]
                acc['max'] = [float(x) for x in arr.max(axis=0)]
        acc_i = len(self.doc['accessors'])
        self.doc['accessors'].append(acc)
        return acc_i

    def add_png_texture(self, png_bytes, name):
        bv_i = self.add_buffer_view(png_bytes, target=None)
        imgs = self.doc.setdefault('images', [])
        img_i = len(imgs)
        imgs.append({'bufferView': bv_i, 'mimeType': 'image/png', 'name': name})
        samplers = self.doc.setdefault('samplers', [])
        samp_i = len(samplers)
        samplers.append({
            'magFilter': 9729,  # LINEAR
            'minFilter': 9987,  # LINEAR_MIPMAP_LINEAR
            'wrapS': 33071,     # CLAMP_TO_EDGE
            'wrapT': 33071,     # CLAMP_TO_EDGE
        })
        texs = self.doc.setdefault('textures', [])
        tex_i = len(texs)
        texs.append({'sampler': samp_i, 'source': img_i, 'name': name})
        return tex_i

    def apply_texture_to_material(self, mat_i, tex_i, clone_name=None):
        if clone_name is not None:
            mat = copy.deepcopy(self.doc['materials'][mat_i])
            mat['name'] = clone_name
            mat_i = len(self.doc['materials'])
            self.doc['materials'].append(mat)
        mat = self.doc['materials'][mat_i]
        pbr = mat.setdefault('pbrMetallicRoughness', {})
        pbr['baseColorTexture'] = {'index': tex_i}
        pbr['baseColorFactor'] = [1.0, 1.0, 1.0, 1.0]
        return mat_i

    def assign_planar_uv(self, prim, front_tri_mask_fn, uv_fn, swatch_uv):
        """Split shared front/non-front vertices and write clean TEXCOORD_0."""
        attrs = prim['attributes']
        pos = self.read_accessor(attrs['POSITION']).astype(np.float32)
        nrm = self.read_accessor(attrs['NORMAL']).astype(np.float32) if 'NORMAL' in attrs else None
        idx = self.read_accessor(prim['indices']).reshape(-1, 3).astype(np.uint32)

        is_front = front_tri_mask_fn(pos, idx)
        front_idx = idx[is_front]
        other_idx = idx[~is_front]

        front_verts = np.unique(front_idx)
        other_verts = np.unique(other_idx)
        shared = np.intersect1d(front_verts, other_verts)

        if len(shared) > 0:
            # Duplicate shared vertices so front and non-front triangles never share UVs
            base_n = len(pos)
            remap = np.arange(base_n, dtype=np.uint32)
            new_ids = np.arange(base_n, base_n + len(shared), dtype=np.uint32)
            remap[shared] = new_ids
            other_idx = remap[other_idx]
            pos = np.concatenate([pos, pos[shared]], axis=0)
            if nrm is not None:
                nrm = np.concatenate([nrm, nrm[shared]], axis=0)
            # Rebuild full index array preserving original triangle order
            new_idx = np.empty_like(idx)
            new_idx[is_front] = front_idx
            new_idx[~is_front] = other_idx
            idx = new_idx
            # Re-pack POSITION, NORMAL, indices
            attrs['POSITION'] = self.add_accessor(pos, 'VEC3', 5126, 34962, with_minmax=True)
            if nrm is not None:
                attrs['NORMAL'] = self.add_accessor(nrm, 'VEC3', 5126, 34962, with_minmax=False)
            flat_idx = idx.reshape(-1)
            if len(pos) < 65535:
                prim['indices'] = self.add_accessor(flat_idx.astype(np.uint16), 'SCALAR', 5123, 34963)
            else:
                prim['indices'] = self.add_accessor(flat_idx.astype(np.uint32), 'SCALAR', 5125, 34963)
            # Recompute front vertex set
            front_verts = np.unique(idx[is_front])

        uv = np.empty((len(pos), 2), dtype=np.float32)
        uv[:, 0] = swatch_uv[0]
        uv[:, 1] = swatch_uv[1]
        if len(front_verts) > 0:
            uv[front_verts] = uv_fn(pos[front_verts])
        attrs['TEXCOORD_0'] = self.add_accessor(uv, 'VEC2', 5126, 34962, with_minmax=False)
        return int(is_front.sum()), int((~is_front).sum())

    def filter_primitive_tris(self, prim, keep_tri_mask_fn):
        """Filter triangles in a primitive; returns remaining tri count (0 => caller should drop prim)."""
        attrs = prim['attributes']
        pos = self.read_accessor(attrs['POSITION']).astype(np.float32)
        nrm = self.read_accessor(attrs['NORMAL']).astype(np.float32) if 'NORMAL' in attrs else None
        uv0 = self.read_accessor(attrs['TEXCOORD_0']).astype(np.float32) if 'TEXCOORD_0' in attrs else None
        idx = self.read_accessor(prim['indices']).reshape(-1, 3).astype(np.uint32)
        keep = keep_tri_mask_fn(pos, idx)
        kept_idx = idx[keep]
        if len(kept_idx) == 0:
            return 0
        if len(kept_idx) == len(idx):
            return len(idx)
        # Compact vertices so deleted triangles take 0 bytes
        used_v, inv = np.unique(kept_idx.reshape(-1), return_inverse=True)
        new_pos = pos[used_v]
        attrs['POSITION'] = self.add_accessor(new_pos, 'VEC3', 5126, 34962, with_minmax=True)
        if nrm is not None:
            attrs['NORMAL'] = self.add_accessor(nrm[used_v], 'VEC3', 5126, 34962)
        if uv0 is not None:
            attrs['TEXCOORD_0'] = self.add_accessor(uv0[used_v], 'VEC2', 5126, 34962)
        flat = inv.astype(np.uint16 if len(new_pos) < 65535 else np.uint32)
        prim['indices'] = self.add_accessor(flat, 'SCALAR', 5123 if flat.dtype == np.uint16 else 5125, 34963)
        return len(kept_idx)

    def remove_nodes_by_name(self, drop_names):
        """Remove specified leaf nodes from scene/parent children lists and strip their mesh refs."""
        drop_ids = {i for i, nd in enumerate(self.doc['nodes']) if nd.get('name') in drop_names}
        if not drop_ids:
            return 0
        for sc in self.doc.get('scenes', []):
            if 'nodes' in sc:
                sc['nodes'] = [n for n in sc['nodes'] if n not in drop_ids]
        for nd in self.doc['nodes']:
            if 'children' in nd:
                nd['children'] = [c for c in nd['children'] if c not in drop_ids]
                if not nd['children']:
                    del nd['children']
        for i in drop_ids:
            self.doc['nodes'][i].pop('mesh', None)
        return len(drop_ids)

    def gc_and_pack(self, dst_path):
        """Garbage-collect unreferenced accessors/bufferViews and pack with lossless Meshopt."""
        # Collect referenced meshes from reachable nodes
        reachable_nodes = set()
        stack = []
        for sc in self.doc.get('scenes', []):
            stack.extend(sc.get('nodes', []))
        while stack:
            ni = stack.pop()
            if ni in reachable_nodes:
                continue
            reachable_nodes.add(ni)
            stack.extend(self.doc['nodes'][ni].get('children', []))

        used_meshes = {self.doc['nodes'][ni]['mesh'] for ni in reachable_nodes if 'mesh' in self.doc['nodes'][ni]}
        # Clear unreferenced meshes' primitives so their accessors get GC'd
        for mi, mesh in enumerate(self.doc.get('meshes', [])):
            if mi not in used_meshes:
                mesh['primitives'] = []

        # Collect used accessors
        used_acc = set()
        for mi in used_meshes:
            for pr in self.doc['meshes'][mi]['primitives']:
                if 'indices' in pr:
                    used_acc.add(pr['indices'])
                for ai in pr.get('attributes', {}).values():
                    used_acc.add(ai)
                for tgt in pr.get('targets', []):
                    for ai in tgt.values():
                        used_acc.add(ai)
        for anim in self.doc.get('animations', []):
            for s in anim.get('samplers', []):
                used_acc.add(s['input'])
                used_acc.add(s['output'])
        for skin in self.doc.get('skins', []):
            if 'inverseBindMatrices' in skin:
                used_acc.add(skin['inverseBindMatrices'])

        old_accs = self.doc.get('accessors', [])
        acc_remap = {}
        new_accs = []
        for ai in sorted(used_acc):
            acc_remap[ai] = len(new_accs)
            new_accs.append(copy.deepcopy(old_accs[ai]))

        # Remap accessor indices in meshes/animations/skins
        for mi in used_meshes:
            for pr in self.doc['meshes'][mi]['primitives']:
                if 'indices' in pr:
                    pr['indices'] = acc_remap[pr['indices']]
                for k, ai in list(pr.get('attributes', {}).items()):
                    pr['attributes'][k] = acc_remap[ai]
                for tgt in pr.get('targets', []):
                    for k, ai in list(tgt.items()):
                        tgt[k] = acc_remap[ai]
        for anim in self.doc.get('animations', []):
            for s in anim.get('samplers', []):
                s['input'] = acc_remap[s['input']]
                s['output'] = acc_remap[s['output']]
        for skin in self.doc.get('skins', []):
            if 'inverseBindMatrices' in skin:
                skin['inverseBindMatrices'] = acc_remap[skin['inverseBindMatrices']]

        self.doc['accessors'] = new_accs

        # Collect used bufferViews (ensure 1 accessor per mesh bufferView for meshopt_pack)
        used_bvs = []
        bv_remap = {}
        new_bin = bytearray()
        new_bvs = []

        def emit_bv(old_bv_i, target_override=None):
            raw = self.bv_bytes[old_bv_i]
            pad = (4 - len(new_bin) % 4) % 4
            new_bin.extend(b'\x00' * pad)
            off = len(new_bin)
            new_bin.extend(raw)
            bv = copy.deepcopy(self.doc['bufferViews'][old_bv_i])
            bv['buffer'] = 0
            bv['byteOffset'] = off
            bv['byteLength'] = len(raw)
            if target_override is not None:
                bv['target'] = target_override
            new_i = len(new_bvs)
            new_bvs.append(bv)
            return new_i

        # Re-emit accessor bufferViews (slice per-accessor if shared)
        index_accs = set()
        attr_accs = set()
        for mi in used_meshes:
            for pr in self.doc['meshes'][mi]['primitives']:
                if 'indices' in pr:
                    index_accs.add(pr['indices'])
                for ai in pr.get('attributes', {}).values():
                    attr_accs.add(ai)

        for ai, acc in enumerate(new_accs):
            if 'bufferView' in acc:
                old_bv_i = acc['bufferView']
                comp = acc['componentType']
                width = TYPE_COMPONENTS[acc['type']]
                size = COMP_SIZE[comp]
                old_bv = self.doc['bufferViews'][old_bv_i]
                stride = old_bv.get('byteStride', width * size)
                a_off = acc.get('byteOffset', 0)
                if a_off != 0 or old_bv['byteLength'] != acc['count'] * width * size or old_bv_i in bv_remap:
                    # Extract tight per-accessor bytes
                    arr = np.ndarray((acc['count'], width), dtype=DTYPES[comp],
                                     buffer=self.bv_bytes[old_bv_i], offset=a_off,
                                     strides=(stride, size))
                    raw = np.ascontiguousarray(arr).tobytes()
                    pad = (4 - len(new_bin) % 4) % 4
                    new_bin.extend(b'\x00' * pad)
                    off = len(new_bin)
                    new_bin.extend(raw)
                    bv = {'buffer': 0, 'byteOffset': off, 'byteLength': len(raw)}
                    if ai in index_accs:
                        bv['target'] = 34963
                    elif ai in attr_accs:
                        bv['target'] = 34962
                    acc['bufferView'] = len(new_bvs)
                    acc.pop('byteOffset', None)
                    new_bvs.append(bv)
                else:
                    tgt = 34963 if ai in index_accs else (34962 if ai in attr_accs else old_bv.get('target'))
                    new_i = emit_bv(old_bv_i, target_override=tgt)
                    bv_remap[old_bv_i] = new_i
                    acc['bufferView'] = new_i
            if 'sparse' in acc:
                for sk in ('indices', 'values'):
                    obv = acc['sparse'][sk]['bufferView']
                    acc['sparse'][sk]['bufferView'] = emit_bv(obv)

        for img in self.doc.get('images', []):
            if 'bufferView' in img:
                img['bufferView'] = emit_bv(img['bufferView'], target_override=None)

        pad = (4 - len(new_bin) % 4) % 4
        new_bin.extend(b'\x00' * pad)
        self.doc['bufferViews'] = new_bvs
        self.doc['buffers'] = [{'byteLength': len(new_bin)}]

        with tempfile.TemporaryDirectory() as td:
            raw_path = Path(td) / 'unpacked.glb'
            write_glb(raw_path, self.doc, bytes(new_bin))
            pack(str(raw_path), str(dst_path), verbose=False)


# ---------------------------------------------------------------------------
# 1. analog-v2/trainer.glb
# ---------------------------------------------------------------------------
def bake_trainer(main_path, base_path, out_path):
    t0 = time.perf_counter()
    src = Asset(main_path)
    base = Asset(base_path)
    ed = EditableGlb(base)

    src_node = src.node('Analog_V2')
    panel_pr = next(p for p in src.primitives(src_node) if src.name(p) == '面板 / 海蓝搪漆')
    silk_pr = next(p for p in src.primitives(src_node) if src.name(p) == '丝印 / 暖白')

    p_pts, _ = src.triangles(panel_pr)
    xmin, xmax = float(p_pts[:, 0].min()), float(p_pts[:, 0].max())
    zmin, zmax = float(p_pts[:, 2].min()), float(p_pts[:, 2].max())
    dx, dz = xmax - xmin, zmax - zmin

    W, H, SS = 4096, 3328, 3
    s_pts, s_idx = src.triangles(silk_pr)
    _, s_c, _ = tri_normals_centers(s_pts, s_idx)
    planar_mask = s_c[:, 1] <= 0.0525
    planar_idx = s_idx[planar_mask]

    # Map (x, z) -> pixel (px, py) at 1x resolution
    px = (s_pts[:, 0] - xmin) / dx * W
    py = (s_pts[:, 2] - zmin) / dz * H
    pts_2d = np.stack([px, py], axis=1)
    tris_2d = pts_2d[planar_idx]

    bg_lin = mat_linear_rgb(src.materials[panel_pr['material']])
    fg_lin = mat_linear_rgb(src.materials[silk_pr['material']])

    img_ss = rasterize_tris_palette(W, H, SS, 0, [(1, tris_2d)])
    png = downsample_palette_to_png(img_ss, [bg_lin, fg_lin], SS)

    tex_i = ed.add_png_texture(png, 'trainer_panel_silkscreen')
    ed_node = ed.doc['nodes'][base.node_index('Analog_V2')]
    ed_prims = ed.doc['meshes'][ed_node['mesh']]['primitives']

    panel_mat_i = base.material_index('面板 / 海蓝搪漆')
    silk_mat_i = base.material_index('丝印 / 暖白')
    ed.apply_texture_to_material(panel_mat_i, tex_i)

    def panel_is_front(pts, idx):
        n, c, _ = tri_normals_centers(pts, idx)
        return (n[:, 1] > 0.7) & (c[:, 1] > 0.0518)

    def panel_uv(pts):
        u = np.clip((pts[:, 0] - xmin) / dx, 0.0, 1.0)
        v = np.clip((pts[:, 2] - zmin) / dz, 0.0, 1.0)
        return np.stack([u, v], axis=1).astype(np.float32)

    ed_panel_pr = next(p for p in ed_prims if p['material'] == panel_mat_i)
    nf, no = ed.assign_planar_uv(ed_panel_pr, panel_is_front, panel_uv, (0.001, 0.001))

    ed_silk_pr = next(p for p in ed_prims if p['material'] == silk_mat_i)
    kept = ed.filter_primitive_tris(ed_silk_pr, lambda pts, idx: tri_normals_centers(pts, idx)[1][:, 1] > 0.0525)
    if kept == 0:
        ed_prims.remove(ed_silk_pr)

    ed.gc_and_pack(out_path)
    print(f'[trainer] {W}x{H} png={len(png)//1024}KB | baked {len(planar_idx)} tris, kept {kept} raised tris | '
          f'panel front={nf} other={no} | {out_path.stat().st_size:,} B | {time.perf_counter()-t0:.2f}s')


# ---------------------------------------------------------------------------
# 2. instruments/AFG-2005.glb
# ---------------------------------------------------------------------------
def bake_afg2005(main_path, base_path, out_path):
    t0 = time.perf_counter()
    src = Asset(main_path)
    base = Asset(base_path)
    ed = EditableGlb(base)

    # Exact front panel XY bounds (meters, padded 2mm)
    xmin, xmax = -0.113, 0.113
    ymin, ymax = 0.000, 0.099
    dx, dy = xmax - xmin, ymax - ymin
    W, H_MAIN, SWATCH_H, SS = 4096, 1800, 48, 3
    H_TOT = H_MAIN + SWATCH_H

    # Materials that will sample this front-panel texture
    surface_mats = ['ivory', 'navy', 'face', 'tan', 'stripe', 'key', 'darkkey', 'white', 'blue']
    text_mats_hf = {'print', 'plaque', 'blueink'}
    text_mats_keys = {'black', 'print', 'plaque'}

    # Palette: index 0..len(palette)-1
    pal_names = surface_mats + ['print', 'plaque', 'blueink', 'black']
    pal_id = {nm: i for i, nm in enumerate(pal_names)}
    pal_lin = [mat_linear_rgb(src.materials[src.material_index(nm)]) for nm in pal_names]
    swatch_uv = {
        nm: ((i + 0.5) / len(surface_mats), (H_MAIN + SWATCH_H * 0.5) / H_TOT)
        for i, nm in enumerate(surface_mats)
    }

    # Collect (sort_key, pid, tris_2d) in world front XY from unmodified `main`
    layers = []

    def world_xy_to_px(pts_w):
        px = (pts_w[:, 0] - xmin) / dx * W
        py = (ymax - pts_w[:, 1]) / dy * H_MAIN
        return np.stack([px, py], axis=1)

    for nd in src.doc['nodes']:
        if 'mesh' not in nd:
            continue
        t = np.array(nd.get('translation', [0.0, 0.0, 0.0]), dtype=np.float32)
        is_hf = (nd['name'] == 'Housing & fascia')
        for pr in src.primitives(nd):
            nm = src.name(pr)
            if nm not in pal_id:
                continue
            pts, idx = src.triangles(pr)
            pts_w = pts + t[None, :]
            n, c_w, _ = tri_normals_centers(pts_w, idx)
            if is_hf and nm in text_mats_hf:
                sel = (c_w[:, 2] > -0.01) & (n[:, 2] > 0.5)
                is_txt = 1
            elif (not is_hf) and nm in text_mats_keys:
                sel = n[:, 2] > 0.5
                is_txt = 1
            elif nm in surface_mats:
                if is_hf:
                    sel = (c_w[:, 2] > -0.001) & (n[:, 2] > 0.85)
                else:
                    z_top = float(pts[:, 2].max())
                    sel = (n[:, 2] > 0.85) & ((c_w[:, 2] - t[2]) > z_top - 0.0003)
                is_txt = 0
            else:
                continue
            if not sel.any():
                continue
            # Group by rounded Z plane so painter's order is exact
            zs = np.round(c_w[sel, 2], 4)
            sel_idx = idx[sel]
            pts_2d = world_xy_to_px(pts_w)
            for zv in np.unique(zs):
                sub = sel_idx[zs == zv]
                layers.append(((float(zv), is_txt), pal_id[nm], pts_2d[sub]))

    layers.sort(key=lambda x: x[0])
    img_ss = rasterize_tris_palette(W, H_MAIN, SS, pal_id['face'], [(pid, t2) for _, pid, t2 in layers])
    png = downsample_palette_to_png(img_ss, pal_lin, SS, [pal_lin[pal_id[nm]] for nm in surface_mats], SWATCH_H)

    tex_i = ed.add_png_texture(png, 'afg2005_front_panel')
    surf_mat_ids = {}
    for nm in surface_mats:
        mi = base.material_index(nm)
        ed.apply_texture_to_material(mi, tex_i)
        surf_mat_ids[mi] = nm

    hf_text_mat_ids = {base.material_index(nm) for nm in text_mats_hf}
    key_text_mat_ids = {base.material_index(nm) for nm in text_mats_keys}

    removed_tris = 0
    for nd in ed.doc['nodes']:
        if 'mesh' not in nd:
            continue
        t = np.array(nd.get('translation', [0.0, 0.0, 0.0]), dtype=np.float32)
        is_hf = (nd['name'] == 'Housing & fascia')
        prims = ed.doc['meshes'][nd['mesh']]['primitives']
        new_prims = []
        for pr in prims:
            mi = pr['material']
            if is_hf and mi in hf_text_mat_ids:
                orig_cnt = ed.read_accessor(pr['indices']).size // 3
                kept = ed.filter_primitive_tris(pr, lambda pts, idx: tri_normals_centers(pts, idx)[1][:, 2] <= -0.01)
                removed_tris += orig_cnt - kept
                if kept > 0:
                    new_prims.append(pr)
                continue
            if (not is_hf) and mi in key_text_mat_ids:
                removed_tris += ed.read_accessor(pr['indices']).size // 3
                continue
            if mi in surf_mat_ids:
                nm = surf_mat_ids[mi]
                sw = swatch_uv[nm]

                def make_uv_fn(trans):
                    def fn(pts):
                        u = np.clip((pts[:, 0] + trans[0] - xmin) / dx, 0.0, 1.0)
                        v = np.clip((ymax - (pts[:, 1] + trans[1])) / dy, 0.0, 1.0) * (H_MAIN / H_TOT)
                        return np.stack([u, v], axis=1).astype(np.float32)
                    return fn

                if is_hf:
                    def is_front(pts, idx):
                        n, c, _ = tri_normals_centers(pts, idx)
                        return (n[:, 2] > 0.85) & (c[:, 2] > -0.001)
                else:
                    def is_front(pts, idx):
                        n, c, _ = tri_normals_centers(pts, idx)
                        z_top = float(pts[:, 2].max())
                        return (n[:, 2] > 0.9) & (c[:, 2] > z_top - 0.00025)

                ed.assign_planar_uv(pr, is_front, make_uv_fn(t), sw)
            new_prims.append(pr)
        ed.doc['meshes'][nd['mesh']]['primitives'] = new_prims

    ed.gc_and_pack(out_path)
    print(f'[AFG-2005] {W}x{H_TOT} png={len(png)//1024}KB | removed {removed_tris} planar text tris | '
          f'{out_path.stat().st_size:,} B | {time.perf_counter()-t0:.2f}s')


# ---------------------------------------------------------------------------
# 3. instruments/GDS-1102A-U.glb
# ---------------------------------------------------------------------------
def bake_gds1102(main_path, base_path, out_path):
    t0 = time.perf_counter()
    src = Asset(main_path)
    base = Asset(base_path)
    ed = EditableGlb(base)

    xmin, xmax = -0.173, 0.173
    ymin, ymax = 0.002, 0.150
    dx, dy = xmax - xmin, ymax - ymin
    W, H_MAIN, SWATCH_H, SS = 4096, 1756, 48, 3
    H_TOT = H_MAIN + SWATCH_H

    # Only Housing & fascia front surfaces receive the front-panel texture;
    # clone materials for Housing & fascia so interactive ch1/ch2 buttons keep plain materials untouched.
    surface_mats = ['ivory', 'face', 'plaque', 'yellow', 'blue']
    text_mats = {'print', 'white', 'blueink'}

    pal_names = surface_mats + ['print', 'white', 'blueink']
    pal_id = {nm: i for i, nm in enumerate(pal_names)}
    pal_lin = [mat_linear_rgb(src.materials[src.material_index(nm)]) for nm in pal_names]
    swatch_uv = {
        nm: ((i + 0.5) / len(surface_mats), (H_MAIN + SWATCH_H * 0.5) / H_TOT)
        for i, nm in enumerate(surface_mats)
    }

    layers = []
    hf_src = src.node('Housing & fascia')

    def xy_to_px(pts):
        px = (pts[:, 0] - xmin) / dx * W
        py = (ymax - pts[:, 1]) / dy * H_MAIN
        return np.stack([px, py], axis=1)

    for pr in src.primitives(hf_src):
        nm = src.name(pr)
        if nm not in pal_id:
            continue
        pts, idx = src.triangles(pr)
        n, c, _ = tri_normals_centers(pts, idx)
        if nm in text_mats:
            sel = (c[:, 2] > -0.01) & (n[:, 2] > 0.5)
            is_txt = 1
        else:
            sel = (c[:, 2] > -0.001) & (n[:, 2] > 0.85)
            is_txt = 0
        if not sel.any():
            continue
        zs = np.round(c[sel, 2], 5)
        sel_idx = idx[sel]
        pts_2d = xy_to_px(pts)
        for zv in np.unique(zs):
            sub = sel_idx[zs == zv]
            # Draw all base surface colors first (by Z), then all front text on top
            # so recessed plaques (e.g. GW INSTEK logo) are never overwritten by higher fascia layers.
            layers.append(((is_txt, float(zv)), pal_id[nm], pts_2d[sub]))

    layers.sort(key=lambda x: x[0])
    img_ss = rasterize_tris_palette(W, H_MAIN, SS, pal_id['face'], [(pid, t2) for _, pid, t2 in layers])
    png = downsample_palette_to_png(img_ss, pal_lin, SS, [pal_lin[pal_id[nm]] for nm in surface_mats], SWATCH_H)

    tex_i = ed.add_png_texture(png, 'gds1102_front_panel')
    # Clone each surface material for Housing & fascia so interactive buttons (ch1/ch2) stay untouched
    cloned_mat_map = {}
    for nm in surface_mats:
        orig_mi = base.material_index(nm)
        new_mi = ed.apply_texture_to_material(orig_mi, tex_i, clone_name=f'{nm}_front_tex')
        cloned_mat_map[orig_mi] = (new_mi, nm)

    text_mat_ids = {base.material_index(nm) for nm in text_mats}
    hf_ed = ed.doc['nodes'][base.node_index('Housing & fascia')]
    prims = ed.doc['meshes'][hf_ed['mesh']]['primitives']
    new_prims = []
    removed_tris = 0

    def gds_uv(pts):
        u = np.clip((pts[:, 0] - xmin) / dx, 0.0, 1.0)
        v = np.clip((ymax - pts[:, 1]) / dy, 0.0, 1.0) * (H_MAIN / H_TOT)
        return np.stack([u, v], axis=1).astype(np.float32)

    def gds_is_front(pts, idx):
        n, c, _ = tri_normals_centers(pts, idx)
        return (n[:, 2] > 0.85) & (c[:, 2] > -0.001)

    for pr in prims:
        mi = pr['material']
        if mi in text_mat_ids:
            orig_cnt = ed.read_accessor(pr['indices']).size // 3
            kept = ed.filter_primitive_tris(pr, lambda pts, idx: tri_normals_centers(pts, idx)[1][:, 2] <= -0.01)
            removed_tris += orig_cnt - kept
            if kept > 0:
                new_prims.append(pr)
            continue
        if mi in cloned_mat_map:
            new_mi, nm = cloned_mat_map[mi]
            pr['material'] = new_mi
            ed.assign_planar_uv(pr, gds_is_front, gds_uv, swatch_uv[nm])
        new_prims.append(pr)
    ed.doc['meshes'][hf_ed['mesh']]['primitives'] = new_prims

    ed.gc_and_pack(out_path)
    print(f'[GDS-1102A-U] {W}x{H_TOT} png={len(png)//1024}KB | removed {removed_tris} planar text tris | '
          f'{out_path.stat().st_size:,} B | {time.perf_counter()-t0:.2f}s')


# ---------------------------------------------------------------------------
# 4. classroom/INS_AC_MILLIVOLT.glb
# ---------------------------------------------------------------------------
def bake_millivolt(main_path, base_path, out_path):
    t0 = time.perf_counter()
    src = Asset(main_path)
    base = Asset(base_path)
    ed = EditableGlb(base)
    W_mats = node_world_mats(src.doc)

    panel_label_names = {
        'ins_ac_millivolt.dial.legend',
        'ins_ac_millivolt.input.coax',
        'ins_ac_millivolt.input.label',
        'ins_ac_millivolt.panel.subtitle',
        'ins_ac_millivolt.panel.title',
        'ins_ac_millivolt.power.label',
        'ins_ac_millivolt.range.title',
        'ins_ac_millivolt.range.volts',
    }
    dial_node_names = set()
    for nd in src.doc['nodes']:
        nm = nd.get('name', '')
        if nm.startswith('ins_ac_millivolt.dial.scale.') or nm.startswith('ins_ac_millivolt.scale.'):
            dial_node_names.add(nm)

    ink_lin = mat_linear_rgb(src.materials[src.material_index('Ink · charcoal')])
    red_lin = mat_linear_rgb(src.materials[src.material_index('Scale · ferric red')])

    def bake_surface(host_name, drop_set, tex_name, W, H_MAIN, SWATCH_H, clone_mat_name):
        hi = src.node_index(host_name)
        Wh = W_mats[hi]
        host_pr = src.primitives(src.doc['nodes'][hi])[0]
        h_pts_l, _ = src.triangles(host_pr)
        h_pts_w = (Wh[:3, :3] @ h_pts_l.T).T + Wh[:3, 3]
        xmin, xmax = float(h_pts_w[:, 0].min()), float(h_pts_w[:, 0].max())
        ymin, ymax = float(h_pts_w[:, 1].min()), float(h_pts_w[:, 1].max())
        dx, dy = xmax - xmin, ymax - ymin
        H_TOT = H_MAIN + SWATCH_H
        SS = 3

        bg_lin = mat_linear_rgb(src.materials[host_pr['material']])
        pal_lin = [bg_lin, ink_lin, red_lin]
        batches = []
        tris_baked = 0
        for ni, nd in enumerate(src.doc['nodes']):
            if nd.get('name') not in drop_set or 'mesh' not in nd:
                continue
            pr = src.primitives(nd)[0]
            mname = src.name(pr)
            pid = 2 if mname == 'Scale · ferric red' else 1
            pts_l, idx = src.triangles(pr)
            pts_w = (W_mats[ni][:3, :3] @ pts_l.T).T + W_mats[ni][:3, 3]
            n_w, _, _ = tri_normals_centers(pts_w, idx)
            # Some planar text faces may be double-sided or +Z; project all front/planar tris
            sel = np.abs(n_w[:, 2]) > 0.5
            if not sel.any():
                sel = np.ones(len(idx), dtype=bool)
            px = (pts_w[:, 0] - xmin) / dx * W
            py = (ymax - pts_w[:, 1]) / dy * H_MAIN
            pts_2d = np.stack([px, py], axis=1)
            batches.append((pid, pts_2d[idx[sel]]))
            tris_baked += int(sel.sum())

        img_ss = rasterize_tris_palette(W, H_MAIN, SS, 0, batches)
        png = downsample_palette_to_png(img_ss, pal_lin, SS, [bg_lin], SWATCH_H)
        tex_i = ed.add_png_texture(png, tex_name)

        ed_hi = base.node_index(host_name)
        ed_pr = ed.doc['meshes'][ed.doc['nodes'][ed_hi]['mesh']]['primitives'][0]
        if clone_mat_name is not None:
            new_mi = ed.apply_texture_to_material(ed_pr['material'], tex_i, clone_name=clone_mat_name)
            ed_pr['material'] = new_mi
        else:
            ed.apply_texture_to_material(ed_pr['material'], tex_i)

        # Transform local verts -> world XY for exact alignment
        R = Wh[:3, :3].astype(np.float32)
        T = Wh[:3, 3].astype(np.float32)

        def is_front(pts_l, idx):
            pts_w = (pts_l @ R.T) + T[None, :]
            n_w, _, _ = tri_normals_centers(pts_w, idx)
            return n_w[:, 2] > 0.85

        def uv_fn(pts_l):
            pts_w = (pts_l @ R.T) + T[None, :]
            u = np.clip((pts_w[:, 0] - xmin) / dx, 0.0, 1.0)
            v = np.clip((ymax - pts_w[:, 1]) / dy, 0.0, 1.0) * (H_MAIN / H_TOT)
            return np.stack([u, v], axis=1).astype(np.float32)

        sw_uv = (0.5, (H_MAIN + SWATCH_H * 0.5) / H_TOT)
        ed.assign_planar_uv(ed_pr, is_front, uv_fn, sw_uv)
        return len(png), tris_baked

    p1_bytes, p1_tris = bake_surface(
        'ins_ac_millivolt.panel.face', panel_label_names, 'millivolt_panel',
        2048, 1248, 32, clone_mat_name='Enamel · warm ivory (printed)'
    )
    p2_bytes, p2_tris = bake_surface(
        'ins_ac_millivolt.screen.main', dial_node_names, 'millivolt_dial',
        2048, 1200, 32, clone_mat_name=None
    )

    dropped = ed.remove_nodes_by_name(panel_label_names | dial_node_names)
    ed.gc_and_pack(out_path)
    print(f'[INS_AC_MILLIVOLT] panel={p1_bytes//1024}KB({p1_tris}t) dial={p2_bytes//1024}KB({p2_tris}t) | '
          f'removed {dropped} nodes | {out_path.stat().st_size:,} B | {time.perf_counter()-t0:.2f}s')


# ---------------------------------------------------------------------------
# 5. bench.glb (psu_body front fascia)
# ---------------------------------------------------------------------------
def bake_bench_psu(main_path, base_path, out_path):
    t0 = time.perf_counter()
    src = Asset(main_path)
    base = Asset(base_path)
    ed = EditableGlb(base)

    src_psu = src.node('psu_body')
    fascia_pr = next(p for p in src.primitives(src_psu) if src.name(p) == 'Instrument fascia | psu')
    ink_pr = next(p for p in src.primitives(src_psu) if src.name(p) == 'Printed graphite')
    pastel_pr = next(p for p in src.primitives(src_psu) if src.name(p) == 'Silkscreen pastel')

    # Compute exact outward plane normal from Printed graphite front tris
    ink_pts, ink_idx = src.triangles(ink_pr)
    n_ink, c_ink, a_ink = tri_normals_centers(ink_pts, ink_idx)
    approx_fn = np.array([0.225, -0.97437, 0.0], dtype=np.float64)
    approx_fn /= np.linalg.norm(approx_fn)
    front_ink = (n_ink @ approx_fn) > 0.9
    fn = (n_ink[front_ink] * a_ink[front_ink, None]).sum(axis=0)
    fn[2] = 0.0
    fn = (fn / np.linalg.norm(fn)).astype(np.float32)
    v_axis = np.array([0.0, 0.0, 1.0], dtype=np.float32)
    u_axis = np.cross(v_axis, fn).astype(np.float32)
    u_axis /= np.linalg.norm(u_axis)

    f_pts, f_idx = src.triangles(fascia_pr)
    fu = f_pts @ u_axis
    fv = f_pts @ v_axis
    umin, umax = float(fu.min()), float(fu.max())
    vmin, vmax = float(fv.min()), float(fv.max())
    du, dv = umax - umin, vmax - vmin

    W, H_MAIN, SWATCH_H, SS = 2048, 2240, 32, 3
    H_TOT = H_MAIN + SWATCH_H

    bg_lin = mat_linear_rgb(src.materials[fascia_pr['material']])
    ink_lin = mat_linear_rgb(src.materials[ink_pr['material']])
    pas_lin = mat_linear_rgb(src.materials[pastel_pr['material']])

    def proj_2d(pts):
        px = ((pts @ u_axis) - umin) / du * W
        py = (vmax - (pts @ v_axis)) / dv * H_MAIN
        return np.stack([px, py], axis=1)

    batches = []
    # Ink front tris on the fascia (d < -14.2)
    d_ink = c_ink @ fn
    ink_sel = ((n_ink @ fn) > 0.5) & (d_ink < -14.2)
    batches.append((1, proj_2d(ink_pts)[ink_idx[ink_sel]]))

    pas_pts, pas_idx = src.triangles(pastel_pr)
    n_pas, c_pas, _ = tri_normals_centers(pas_pts, pas_idx)
    d_pas = c_pas @ fn
    pas_sel = ((n_pas @ fn) > 0.5) & (d_pas < -14.2)
    batches.append((2, proj_2d(pas_pts)[pas_idx[pas_sel]]))

    img_ss = rasterize_tris_palette(W, H_MAIN, SS, 0, batches)
    png = downsample_palette_to_png(img_ss, [bg_lin, ink_lin, pas_lin], SS, [bg_lin], SWATCH_H)

    tex_i = ed.add_png_texture(png, 'psu_fascia_printed')
    ed_psu = ed.doc['nodes'][base.node_index('psu_body')]
    ed_prims = ed.doc['meshes'][ed_psu['mesh']]['primitives']

    fascia_mi = base.material_index('Instrument fascia | psu')
    ink_mi = base.material_index('Printed graphite')
    pas_mi = base.material_index('Silkscreen pastel')
    ed.apply_texture_to_material(fascia_mi, tex_i)

    def psu_is_front(pts, idx):
        n, _, _ = tri_normals_centers(pts, idx)
        return (n @ fn) > 0.7

    def psu_uv(pts):
        u = np.clip(((pts @ u_axis) - umin) / du, 0.0, 1.0)
        v = np.clip((vmax - (pts @ v_axis)) / dv, 0.0, 1.0) * (H_MAIN / H_TOT)
        return np.stack([u, v], axis=1).astype(np.float32)

    ed_fascia_pr = next(p for p in ed_prims if p['material'] == fascia_mi)
    ed.assign_planar_uv(ed_fascia_pr, psu_is_front, psu_uv, (0.5, (H_MAIN + SWATCH_H * 0.5) / H_TOT))

    removed = 0
    new_prims = []
    for pr in ed_prims:
        mi = pr['material']
        if mi in (ink_mi, pas_mi):
            orig = ed.read_accessor(pr['indices']).size // 3
            kept = ed.filter_primitive_tris(pr, lambda pts, idx: (tri_normals_centers(pts, idx)[1] @ fn) >= -14.2)
            removed += orig - kept
            if kept > 0:
                new_prims.append(pr)
        else:
            new_prims.append(pr)
    ed.doc['meshes'][ed_psu['mesh']]['primitives'] = new_prims

    ed.gc_and_pack(out_path)
    print(f'[bench/psu] {W}x{H_TOT} png={len(png)//1024}KB | removed {removed} planar text tris | '
          f'{out_path.stat().st_size:,} B | {time.perf_counter()-t0:.2f}s')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--only', nargs='*', help='Subset of targets (trainer, afg, gds, millivolt, bench)')
    args = parser.parse_args()
    jobs = [
        ('trainer', 'analog-v2/trainer.glb', bake_trainer),
        ('afg', 'instruments/AFG-2005.glb', bake_afg2005),
        ('gds', 'instruments/GDS-1102A-U.glb', bake_gds1102),
        ('millivolt', 'classroom/INS_AC_MILLIVOLT.glb', bake_millivolt),
        ('bench', 'bench.glb', bake_bench_psu),
    ]
    if args.only:
        want = set(args.only)
        jobs = [j for j in jobs if j[0] in want]

    with tempfile.TemporaryDirectory() as td:
        td = Path(td)
        for key, rel, fn in jobs:
            main_p = td / f'main_{key}.glb'
            base_p = td / f'base_{key}.glb'
            git_asset('main', rel, main_p)
            git_asset(P1_BASE_REF, rel, base_p)
            out_p = ASSETS / rel
            fn(main_p, base_p, out_p)


if __name__ == '__main__':
    main()
