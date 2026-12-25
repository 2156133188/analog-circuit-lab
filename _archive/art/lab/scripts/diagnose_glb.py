# -*- coding: utf-8 -*-
"""Non-Blender GLB volume diagnosis: JSON chunk + BIN chunk breakdown.
Usage: python diagnose_glb.py <lab.glb> [out_report.txt]
"""
import json, struct, sys, os
from collections import defaultdict

CT_SIZE = {5120:1,5121:1,5122:2,5123:2,5125:4,5126:4}
TY_N = {"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4,"MAT2":4,"MAT3":9,"MAT4":16}

def read_glb(path):
    with open(path, "rb") as f:
        data = f.read()
    magic, version, total = struct.unpack("<III", data[:12])
    assert magic == 0x46546C67, "not a GLB"
    off = 12
    gj = {}
    bin_off = bin_len = 0
    while off < total:
        clen, ctype = struct.unpack("<II", data[off:off+8])
        chunk = data[off+8:off+8+clen]
        if ctype == 0x4E4F534A:  # JSON
            gj = json.loads(chunk.decode("utf-8"))
        elif ctype == 0x004E4942:
            bin_off, bin_len = off+8, clen
        off += 8 + clen
    return gj, data[bin_off:bin_off+bin_len]

def acc_bytes(acc, gltf, bv):
    if acc.get("bufferView") is not None:
        v = bv[acc["bufferView"]]
        return v.get("byteLength", 0)
    return acc.get("count",0) * CT_SIZE.get(acc.get("componentType",5126),4) * TY_N.get(acc.get("type","SCALAR"),1)

def analyze(path):
    gltf, binb = read_glb(path)
    bv = gltf.get("bufferViews", [])
    acc = gltf.get("accessors", [])
    meshes = gltf.get("meshes", [])
    nodes = gltf.get("nodes", [])
    images = gltf.get("images", [])
    mats = gltf.get("materials", [])
    anims = gltf.get("animations", [])

    per_mesh = []
    tot_pos = tot_idx = tot_attr = 0
    for mi, m in enumerate(meshes):
        pos_b = idx_b = attr_b = 0
        verts = 0
        for p in m.get("primitives", []):
            attrs = p.get("attributes", {})
            for an, ai in attrs.items():
                b = acc_bytes(acc[ai], gltf, bv)
                if an == "POSITION":
                    pos_b += b; verts = acc[ai].get("count", verts)
                else:
                    attr_b += b
            if p.get("indices") is not None:
                idx_b += acc_bytes(acc[p["indices"]], gltf, bv)
        per_mesh.append({"name": m.get("name", f"mesh{mi}"), "pos": pos_b,
                         "idx": idx_b, "attr": attr_b, "verts": verts,
                         "total": pos_b+idx_b+attr_b})
        tot_pos += pos_b; tot_idx += idx_b; tot_attr += attr_b
    per_mesh.sort(key=lambda x: -x["total"])

    img_rows = []
    for ii, im in enumerate(images):
        b = 0
        if im.get("bufferView") is not None:
            b = bv[im["bufferView"]].get("byteLength", 0)
        img_rows.append({"name": im.get("name", f"img{ii}"), "bytes": b,
                         "mime": im.get("mimeType", "")})
    img_rows.sort(key=lambda x: -x["bytes"])

    # node name prefixes (06_Instruments placeholders)
    prefix = defaultdict(int)
    instr_keywords = ("Trainer","Scope","SignalGen","PSU","Multimeter","Millivolt","ChipTray","ChipClip")
    instr_nodes = 0
    for n in nodes:
        nm = n.get("name","")
        if any(k in nm for k in instr_keywords):
            instr_nodes += 1
        prefix[nm.split("_")[0] if nm else "<unnamed>"] += 1

    return {
        "path": path, "size": os.path.getsize(path),
        "bin_len": len(binb), "nodes": len(nodes), "meshes": len(meshes),
        "primitives": sum(len(m.get("primitives",[])) for m in meshes),
        "images": len(images), "materials": len(mats), "animations": len(anims),
        "accessors": len(acc), "bufferViews": len(bv),
        "tot_pos": tot_pos, "tot_idx": tot_idx, "tot_attr": tot_attr,
        "per_mesh": per_mesh, "img_rows": img_rows,
        "instr_nodes": instr_nodes, "prefix": dict(prefix),
    }

def fmt(b):
    return f"{b/1024:.1f}KB"

def report(a, label):
    L = []
    L.append(f"===== {label}: {os.path.basename(a['path'])} =====")
    L.append(f"file={a['size']} bytes ({fmt(a['size'])}); BIN={fmt(a['bin_len'])}")
    L.append(f"nodes={a['nodes']} meshes={a['meshes']} primitives={a['primitives']} "
             f"images={a['images']} materials={a['materials']} animations={a['animations']} "
             f"accessors={a['accessors']} bufferViews={a['bufferViews']}")
    L.append(f"geometry totals: POSITION={fmt(a['tot_pos'])} INDEX={fmt(a['tot_idx'])} "
             f"other-attr={fmt(a['tot_attr'])} geoTotal={fmt(a['tot_pos']+a['tot_idx']+a['tot_attr'])}")
    L.append(f"06 instrument/chip placeholder nodes = {a['instr_nodes']}")
    L.append("")
    L.append("--- Top 20 mesh by bytes (name | verts | pos | idx | attr | total) ---")
    for r in a["per_mesh"][:20]:
        L.append(f"{r['name'][:48]:48} | v={r['verts']:6} | {fmt(r['pos']):>9} | {fmt(r['idx']):>9} | {fmt(r['attr']):>9} | {fmt(r['total']):>9}")
    L.append("")
    L.append("--- Images ---")
    for r in a["img_rows"]:
        L.append(f"{r['name'][:40]:40} | {fmt(r['bytes']):>9} | {r['mime']}")
    L.append("")
    return "\n".join(L)

if __name__ == "__main__":
    paths = sys.argv[1:]
    out = sys.argv[2] if len(sys.argv) > 2 else None
    results = [analyze(p) for p in paths]
    txt = "\n".join(report(a, f"#{i+1}") for i, a in enumerate(results))
    if len(results) == 2:
        a, b = results
        txt += "\n===== DELTA (current - wave3) =====\n"
        txt += f"file bytes: {a['size']} - {b['size']} = {a['size']-b['size']}\n"
        txt += f"geoTotal: {a['tot_pos']+a['tot_idx']+a['tot_attr']} - {b['tot_pos']+b['tot_idx']+b['tot_attr']} = "
        txt += f"{(a['tot_pos']+a['tot_idx']+a['tot_attr'])-(b['tot_pos']+b['tot_idx']+b['tot_attr'])}\n"
        mb = {r['name']: r for r in b['per_mesh']}
        txt += "\n-- per-mesh delta (top 20 growth) --\n"
        deltas = []
        for r in a['per_mesh']:
            old = mb.get(r['name'], {'total':0,'verts':0})
            deltas.append((r['total']-old['total'], r['name'], r['verts'], old['verts']))
        deltas.sort(key=lambda x: -x[0])
        for d, name, v, ov in deltas[:20]:
            txt += f"{name[:48]:48} | Δ={fmt(d):>9} | verts {ov}->{v}\n"
    print(txt)
    if out:
        with open(out, "w", encoding="utf-8") as f:
            f.write(txt)
