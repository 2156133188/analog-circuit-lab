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

## Design notes

- **Meshopt trade-off**: Blender's built-in meshopt exporter applies a 12-bit `EXPONENTIAL` filter to
  POSITION/NORMAL, which is lossy (≈0.05 mm error at 0.2 m local coords, but up to 1–2 mm on assets whose
  local coordinates are 2–5 m, e.g. classroom chalk strokes). P1 therefore uses Blender's built-in
  `builtin_exp` mode only for `trainer.glb` (original export format, local coords < 0.2 m), and the lossless
  `meshopt_pack.py` codec for every other optimized asset. `bench.glb` and `VICTOR-VC9806+.glb` were packed
  losslessly from their original uncompressed buffers.
- **BBox preservation**: after decimation, `optimize_glb.py` rescales each object's world-space AABB back to
  its pre-decimation bounds (ratio guard 0.5–2.0), eliminating per-object bounding-box drift while leaving the
  node transforms unchanged. Catastrophically collapsible/non-manifold objects are excluded and kept untouched
  (see `CLASSROOM_EXCLUDE` / `defective exclusions` in `p1_optimize.py`).
- **Hero protection**: `trainer.glb` only reduces the `Analog V2 static geometry` mesh (677,083 → 237,481 tris);
  all 19 control/LED meshes are untouched (36,540 tris). GDS-1102A-U and AFG-2005 only reduce the housing mesh
  (to 53,154 / 37,588 tris); all control/LCD/socket nodes, names, transforms and extras are unchanged.
- **Background dressing**: 15 classroom assets reduced to ~40–46% of original triangle count (50–60% cut),
  tiny text/plaque meshes (<100 tris) and fragile exclusions kept untouched. DOC_Manual page-curl morph targets
  (`targetNames: ["掀起右下页角"]`) are preserved.
- **Texture caps**: VICTOR `panel_print` 3280×7280 → 923×2048 (PNG, Lanczos), `logo_print` 2897×513 →
  2048×363; DOC_Manual 1400×1980 → 724×1024 (×4); DOC_Terminal 1920×1080 → 1024×576.
