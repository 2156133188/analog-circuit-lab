"""Resize oversized embedded PNG/JPEG/WebP textures in a GLB (Lanczos), keeping all else byte-identical.

Run: python tools/asset-opt/resize_glb_textures.py <glb> [max_edge=2048] [--targets name1,name2]
Only images with max(width,height) > max_edge are resized, preserving aspect ratio.
"""
import io
import json
import struct
import sys
from pathlib import Path

from PIL import Image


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


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    targets = None
    explicit = {}
    for a in sys.argv[1:]:
        if a.startswith('--targets='):
            targets = set(a.split('=', 1)[1].split(','))
        elif a.startswith('--size='):
            # --size=panel_print:1846x4096 (repeatable)
            name, dims = a.split('=', 1)[1].split(':', 1)
            w, h = dims.lower().split('x')
            explicit[name] = (int(w), int(h))
    glb = args[0]
    max_edge = int(args[1]) if len(args) > 1 else 2048
    j, b = read_glb(glb)
    images = j.get('images', [])
    buffer_views = j.get('bufferViews', [])

    # Extract chunks, resize, rebuild buffer compactly with new image bytes.
    replacements = {}
    report = []
    for i, im in enumerate(images):
        if targets and im.get('name') not in targets:
            continue
        bv_i = im.get('bufferView')
        if bv_i is None:
            continue
        bv = buffer_views[bv_i]
        off = bv.get('byteOffset', 0)
        ln = bv['byteLength']
        raw = b[off:off + ln]
        img = Image.open(io.BytesIO(raw))
        w, h = img.size
        name = im.get('name') or str(i)
        if name in explicit:
            nw, nh = explicit[name]
        else:
            if max(w, h) <= max_edge:
                continue
            scale = max_edge / max(w, h)
            nw = max(1, int(round(w * scale)))
            nh = max(1, int(round(h * scale)))
        img = img.resize((nw, nh), Image.Resampling.LANCZOS)
        out = io.BytesIO()
        mime = im.get('mimeType', 'image/png')
        if mime == 'image/jpeg':
            img.convert('RGB').save(out, format='JPEG', quality=92, subsampling=0, optimize=True, progressive=True)
        elif mime == 'image/webp':
            img.save(out, format='WEBP', quality=92, method=6)
        else:
            # Keep original PNG mode (RGB/RGBA); maximize lossless compression.
            img.save(out, format='PNG', optimize=True, compress_level=9)
        new = out.getvalue()
        replacements[bv_i] = new
        report.append(f'{name}: {w}x{h} ({ln} B) -> {nw}x{nh} ({len(new)} B)')

    if not replacements:
        print(f'NO TEXTURES RESIZED in {glb}')
        return

    # Rebuild buffer preserving all other views exactly.
    new_bv = []
    new_bin = bytearray()
    for i, bv in enumerate(buffer_views):
        bv2 = dict(bv)
        if i in replacements:
            chunk = replacements[i]
            # image bytes need not be 4-aligned internally, but bufferView must be aligned to 4
            pad = (4 - len(new_bin) % 4) % 4
            new_bin += b'\x00' * pad
            bv2['byteOffset'] = len(new_bin)
            bv2['byteLength'] = len(chunk)
            new_bin += chunk
        else:
            off = bv.get('byteOffset', 0)
            ln = bv['byteLength']
            pad = (4 - len(new_bin) % 4) % 4
            new_bin += b'\x00' * pad
            bv2['byteOffset'] = len(new_bin)
            new_bin += b[off:off + ln]
        new_bv.append(bv2)
    new_bin += b'\x00' * ((4 - len(new_bin) % 4) % 4)
    j['bufferViews'] = new_bv
    j['buffers'] = [{'byteLength': len(new_bin)}]
    old_size = len(Path(glb).read_bytes())
    write_glb(glb, j, bytes(new_bin))
    print(f'RESIZED {glb}: {old_size} -> {len(Path(glb).read_bytes())} bytes')
    for line in report:
        print('  ', line)


if __name__ == '__main__':
    main()
