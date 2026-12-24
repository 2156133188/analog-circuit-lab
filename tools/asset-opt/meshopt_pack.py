"""Lossless EXT_meshopt_compression packer for GLB exported uncompressed by Blender 5.3.1.

Blender's built-in meshopt exporter applies a 12-bit EXPONENTIAL filter to POSITION/NORMAL,
which is noticeably lossy for assets whose local coordinates are several metres (up to ~1-2 mm
shifts on chalk/room props). This script re-encodes every vertex/index bufferView with meshopt's
lossless codecs (no filter) using the meshoptimizer bridge DLL shipped with Blender, and writes
a standard EXT_meshopt_compression GLB compatible with Three.js MeshoptDecoder.

Run: python tools/asset-opt/meshopt_pack.py <raw.glb> <packed.glb>
"""
import ctypes
import json
import os
import struct
import sys
from pathlib import Path

import numpy as np

DEFAULT_DLL = r'E:\SteamLibrary\steamapps\common\Blender\blender.shared\bf_intern_meshopt_bridge.dll'
COMP_SIZE = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
TYPE_COMPONENTS = {
    'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT2': 4, 'MAT3': 9, 'MAT4': 16,
}

_lib = None


def lib_read(path=None):
    global _lib
    if _lib is not None:
        return _lib
    dll = path or os.environ.get('MESHOPT_BRIDGE_DLL', DEFAULT_DLL)
    lib = ctypes.CDLL(dll)
    lib.encodeIndexVersion.argtypes = [ctypes.c_int]
    lib.encodeIndexVersion.restype = None
    lib.encodeIndexVersion(1)
    lib.encodeVertexVersion.argtypes = [ctypes.c_int]
    lib.encodeVertexVersion.restype = None
    lib.encodeVertexVersion(0)  # EXT_meshopt_compression
    lib.encodeIndexBufferBound.argtypes = [ctypes.c_size_t, ctypes.c_size_t]
    lib.encodeIndexBufferBound.restype = ctypes.c_size_t
    lib.encodeIndexBuffer.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_void_p, ctypes.c_size_t]
    lib.encodeIndexBuffer.restype = ctypes.c_size_t
    lib.encodeVertexBufferBound.argtypes = [ctypes.c_size_t, ctypes.c_size_t]
    lib.encodeVertexBufferBound.restype = ctypes.c_size_t
    lib.encodeVertexBuffer.argtypes = [ctypes.c_void_p, ctypes.c_size_t, ctypes.c_void_p, ctypes.c_size_t, ctypes.c_size_t]
    lib.encodeVertexBuffer.restype = ctypes.c_size_t
    _lib = lib
    return lib


def read_glb(path):
    data = Path(path).read_bytes()
    magic, version, total = struct.unpack_from('<III', data, 0)
    assert magic == 0x46546C67, path
    off = 12
    j = None
    b = None
    while off < total:
        length, ctype = struct.unpack_from('<II', data, off)
        chunk = data[off + 8:off + 8 + length]
        if ctype == 0x4E4F534A:
            j = json.loads(chunk.decode('utf-8'))
        elif ctype == 0x004E4942:
            b = chunk
        off += 8 + length + ((4 - length % 4) % 4)
    return j, b


def write_glb(path, j, b):
    js = json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    js += b' ' * ((4 - len(js) % 4) % 4)
    b += b'\x00' * ((4 - len(b) % 4) % 4)
    total = 12 + 8 + len(js) + 8 + len(b)
    out = bytearray()
    out += struct.pack('<III', 0x46546C67, 2, total)
    out += struct.pack('<II', len(js), 0x4E4F534A)
    out += js
    out += struct.pack('<II', len(b), 0x004E4942)
    out += b
    Path(path).write_bytes(bytes(out))


def encode_indices(raw, comp_size):
    lib = lib_read()
    idx = np.frombuffer(raw, dtype=np.uint16 if comp_size == 2 else np.uint32).astype(np.uint32, copy=True)
    count = len(idx)
    if count == 0:
        return b''
    vertex_count = int(idx.max()) + 1
    bound = lib.encodeIndexBufferBound(count, vertex_count)
    buf = (ctypes.c_ubyte * bound)()
    written = lib.encodeIndexBuffer(buf, bound, idx.ctypes.data_as(ctypes.c_void_p), count)
    return bytes(buf[:written])


def encode_attributes(raw, count, stride):
    lib = lib_read()
    raw_arr = np.frombuffer(raw, dtype=np.uint8)
    assert len(raw_arr) == count * stride, (len(raw_arr), count, stride)
    arr = np.ascontiguousarray(raw_arr)
    bound = lib.encodeVertexBufferBound(count, stride)
    buf = (ctypes.c_ubyte * bound)()
    written = lib.encodeVertexBuffer(buf, bound, arr.ctypes.data_as(ctypes.c_void_p), count, stride)
    return bytes(buf[:written])


def pack(src, dst, verbose=True):
    j, b = read_glb(src)
    buffers = j.get('buffers', [])
    if len(buffers) != 1:
        raise ValueError('expected a single uncompressed buffer: ' + src)
    total_len = buffers[0]['byteLength']
    assert len(b) >= total_len, (len(b), total_len)
    b = b[:total_len]
    bvs = j.get('bufferViews', [])
    accessors = j.get('accessors', [])
    acc_by_bv = {}
    sparse_bvs = set()
    for a in accessors:
        if 'bufferView' in a:
            bv_i = a['bufferView']
            # One accessor per bufferView in Blender's uncompressed output.
            if bv_i in acc_by_bv:
                acc_by_bv[bv_i] = None  # ambiguous: leave raw
            else:
                acc_by_bv[bv_i] = a
        if 'sparse' in a:
            sparse_bvs.add(a['sparse']['indices']['bufferView'])
            sparse_bvs.add(a['sparse']['values']['bufferView'])

    mesh_bvs = {}
    for bv_i, bv in enumerate(bvs):
        if bv_i in sparse_bvs:
            continue
        target = bv.get('target')
        a = acc_by_bv.get(bv_i)
        if target not in (34962, 34963) and a is None:
            continue
        if a is None:
            raise ValueError(f'bufferView {bv_i} has target {target} but no single accessor')
        off = bv.get('byteOffset', 0)
        ln = bv['byteLength']
        acc_off = a.get('byteOffset', 0) or 0
        if acc_off != 0:
            raise ValueError('accessor byteOffset != 0 not supported')
        csize = COMP_SIZE[a['componentType']]
        if target == 34963:
            stride = csize
            count = a['count']
            raw = b[off:off + ln]
            if ln != count * stride:
                raise ValueError(f'index BV length mismatch {ln} != {count}*{stride}')
            mesh_bvs[bv_i] = ('TRIANGLES', count, stride, raw, csize)
        else:
            if bv.get('byteStride') is not None:
                stride = bv['byteStride']
            else:
                stride = csize * TYPE_COMPONENTS[a['type']]
            count = a['count']
            raw = b[off:off + ln]
            if ln != count * stride:
                raise ValueError(f'attr BV length mismatch {ln} != {count}*{stride} (bv {bv_i}, acc {a.get("type")})')
            mesh_bvs[bv_i] = ('ATTRIBUTES', count, stride, raw, csize)

    new_bin = bytearray()
    new_bvs = []
    n_comp = 0
    for bv_i, bv in enumerate(bvs):
        bv2 = dict(bv)
        if bv_i in mesh_bvs:
            mode, count, stride, raw, csize = mesh_bvs[bv_i]
            if mode == 'TRIANGLES':
                comp = encode_indices(raw, csize)
            else:
                comp = encode_attributes(raw, count, stride)
            pad = (4 - len(new_bin) % 4) % 4
            new_bin += b'\x00' * pad
            comp_off = len(new_bin)
            new_bin += comp
            ext = {
                'buffer': 0,
                'byteOffset': comp_off,
                'byteStride': stride,
                'byteLength': len(comp),
                'count': count,
                'mode': mode,
            }
            bv2['buffer'] = 1
            # Fallback buffer view (not present in the GLB, same convention as Blender's exporter).
            bv2['byteLength'] = count * stride
            bv2.pop('byteOffset', None)
            bv2['extensions'] = {**(bv.get('extensions') or {}), 'EXT_meshopt_compression': ext}
            n_comp += 1
        else:
            off = bv.get('byteOffset', 0)
            ln = bv['byteLength']
            pad = (4 - len(new_bin) % 4) % 4
            new_bin += b'\x00' * pad
            bv2['buffer'] = 0
            bv2['byteOffset'] = len(new_bin)
            new_bin += b[off:off + ln]
        new_bvs.append(bv2)
    new_bin += b'\x00' * ((4 - len(new_bin) % 4) % 4)

    new_j = dict(j)
    new_j['bufferViews'] = new_bvs
    new_j['buffers'] = [
        {'byteLength': len(new_bin)},
        {'byteLength': total_len, 'extensions': {'EXT_meshopt_compression': {'fallback': True}}},
    ]
    used = [e for e in (j.get('extensionsUsed') or []) if e != 'EXT_meshopt_compression']
    new_j['extensionsUsed'] = ['EXT_meshopt_compression'] + used
    req = [e for e in (j.get('extensionsRequired') or []) if e != 'EXT_meshopt_compression']
    new_j['extensionsRequired'] = ['EXT_meshopt_compression'] + req
    write_glb(dst, new_j, bytes(new_bin))
    if verbose:
        print(f'PACKED {src} ({len(Path(src).read_bytes())} B) -> {dst} ({len(Path(dst).read_bytes())} B) '
              f'compressed {n_comp}/{len(bvs)} bufferViews (lossless)')
    return len(Path(dst).read_bytes())


if __name__ == '__main__':
    pack(sys.argv[1], sys.argv[2])
