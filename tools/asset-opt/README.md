# P1 Blender Asset Optimization Toolkit

Offline, reproducible scripts for the P1 Steam-Blender asset slimming pass (`apps/lab3d/game/assets`).
No `.blend` sources, game JS, CSS, `runtime.js`, `apps/lab-next` or `geometry.json` are modified.

## Scripts

| Script | Purpose |
|---|---|
| `prune_bench.py` | Layer 1: lossless GLB-level pruning of `bench.glb` dead parts (kept nodes: `bench_body`, `psu_body`, `voltage`, `psuOn`, `board_body`[Textured case + Satin aluminium prims], `card_body`, `studio_body`). Kept accessors/materials/texture bytes are copied 1:1. |
| `resize_glb_textures.py` | Layer 1: Lanczos resize of oversized embedded PNGs (max edge 2048 for VICTOR, 1024 for DOC_Manual/DOC_Terminal), everything else byte-identical. |
| `optimize_glb.py` | Blender 5.3.1 headless worker: import GLB, optional Weld / Limited Dissolve (material+sharp delimited) / Decimate Collapse (+ triangulate) / world-bbox restore, export GLB with extras, then meshopt-compress. |
| `meshopt_pack.py` | Lossless `EXT_meshopt_compression` packer using Blender's `bf_intern_meshopt_bridge.dll` (no EXPONENTIAL lossy filter). Used for assets with metre-scale local coordinates (classroom props, bench, VICTOR). |
| `p1_optimize.py` | Orchestrator with the exact P1 specs for trainer, GDS-1102A-U, AFG-2005 and the 15 classroom assets. `--dry-run` writes to `candidates/`, default replaces assets in place. |
| `measure_geometry.py` | Blender headless world-space BBox + vertex→surface deviation + trainer port alignment check. |
| `verify_p1.py` | Full verification: bytes/tris/texture-dim table, node/extras/transform/material/extension checks, morph target check, Blender-decoded BBox (<0.5 mm) & bench kept-geometry deviation. Requires a backup of the original `assets` dir via `--orig-root`. |
| `edge_capture.mjs` | Local static server + Edge headless (`--headless=new --use-angle=d3d11 --ignore-gpu-blocklist`) CDP smoke test: `BenchGame.ready/roomReady/dressingDone`, console/page/network errors, `renderInfo`, `gpuMemory`, and 4 screenshots per lab. |

## Full P1 reproduction order (from original repo assets)

```powershell
# 1. Backup original assets
Copy-Item -Recurse apps\lab3d\game\assets <backup>\assets

# 2. Layer 1: lossless prune + textures
python tools\asset-opt\prune_bench.py apps\lab3d\game\assets\bench.glb
python tools\asset-opt\resize_glb_textures.py "apps\lab3d\game\assets\instruments\VICTOR-VC9806+.glb" 2048
python tools\asset-opt\resize_glb_textures.py apps\lab3d\game\assets\classroom\DOC_Manual.glb 1024
python tools\asset-opt\resize_glb_textures.py apps\lab3d\game\assets\classroom\DOC_Terminal.glb 1024
python tools\asset-opt\meshopt_pack.py apps\lab3d\game\assets\bench.glb apps\lab3d\game\assets\bench.glb
python tools\asset-opt\meshopt_pack.py "apps\lab3d\game\assets\instruments\VICTOR-VC9806+.glb" "apps\lab3d\game\assets\instruments\VICTOR-VC9806+.glb"

# 3. Layer 2: geometry + meshopt (dry-run first if preferred)
python tools\asset-opt\p1_optimize.py --dry-run
python tools\asset-opt\p1_optimize.py

# 4. Verify
python tools\asset-opt\verify_p1.py --orig-root <backup>\assets
node apps\lab3d\game\check-analog-v2.mjs
node "model-source\实验板\蓝箱课程套件\check.mjs"

# 5. Real-browser checks & screenshots
node tools\asset-opt\edge_capture.mjs --root . --port 8795 --cdp-port 9345 --out "$env:TEMP\lab3d-p1-shots" --prefix after --labs "01,09"
```

## Design notes (instrument repair pass)

- **Meshopt**: all optimized assets now use the lossless `meshopt_pack.py` codec (no 12-bit `EXPONENTIAL`
  filter). Blender's built-in `builtin_exp` mode is no longer used anywhere.
- **Material-aware hard-surface simplification**: `optimize_glb.py` splits multi-material meshes by
  material slot, applies `Weld + Limited Dissolve(1°) + Decimate` only to unprotected material parts,
  joins back, then clears mangled custom split normals, restores the world AABB and applies a 30° `EdgeSplit`
  (`use_edge_angle=True, split_angle=radians(30), use_edge_sharp=True`) before exporting. All 3D text /
  silkscreen / scale / face material slots are excluded from decimation (0 decimation, triangle counts unchanged).
- **Hero instruments**:
  - `trainer.glb`: `丝印 / 暖白` (106,322 tris) + `面板 / 海蓝搪漆` (39,951 tris) and small marking/icon
    materials are protected; jack/component/cylinder materials go through ratio 0.30; static 677,083 → 280,302,
    36,540 control/LED tris untouched; BBox 0.000 mm.
  - `GDS-1102A-U.glb` / `AFG-2005.glb`: `print/blueink/plaque/face/white/ivory/stripe(/lcd)` protected;
    only housing structural materials decimated (ratio 0.5); BBox 0.000 mm.
  - `VICTOR-VC9806+.glb`: 0 decimation, lossless meshopt; `panel_print` 3280×7280 → 1846×4096 (Lanczos PNG),
    `logo_print` 2897×513 kept original size; `lcd_off` untouched.
  - `INS_AC_MILLIVOLT.glb`: 0 decimation, lossless meshopt only (all scale ink / needle / pointer untouched).
  - `bench.glb` `psu_body`: untouched geometry (0 decimation), kept in pruned bench.
- **Background instruments** `INS_SCOPE` / `INS_GENERATOR` / `INS_PSU`: `Printed graphite`, fascia, display and
  keycap material slots protected; remaining hard-surface material parts decimated (0.30 / 0.30 / 0.35) with
  30° EdgeSplit and lossless meshopt.
- **Background dressing**: 15 classroom assets reduced to ~40–46% of original triangle count (50–60% cut),
  tiny text/plaque meshes (<100 tris) and fragile exclusions kept untouched. DOC_Manual page-curl morph targets
  (`targetNames: ["掀起右下页角"]`) are preserved.
- **Texture caps**: VICTOR `panel_print` 1846×4096 (PNG Lanczos), `logo_print` 2897×513 (original); DOC_Manual
  1400×1980 → 724×1024 (×4); DOC_Terminal 1920×1080 → 1024×576.
- **Zoom comparison**: `python tools/asset-opt/zoom_compare.py --before-dir <baseline> --after-dir <after> --out-dir <after>`
  writes 1:1 crops for trainer/scope/gen/dmm/millivolt/psu and prints MAE / p99 / max channel differences.
