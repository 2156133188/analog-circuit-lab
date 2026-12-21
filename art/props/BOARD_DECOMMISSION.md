# R2 板卡与旧 boards 去留评估（Lane 6，静态核对，2026-12-22）

> 范围：仅静态读取 GLB 文件头 JSON 节点集合，未开 Blender、未改旧目录。
> 旧目录 `apps/lab3d` 只读；本文件不执行删除/归档操作，结论待产品 / Chief 确认。

## 1. 两份板卡的对应关系

| 旧源（lab3d 只读） | 新包（lab-next props） | 节点数 | 网格数 | 节点名集合差异 |
| --- | --- | ---: | ---: | --- |
| `boards/BOARD_01.glb` | `boards/r2-01.glb` | 48 / 48 | 37 / 37 | 0 缺失 / 0 多余 |
| `boards/BOARD_02.glb` | `boards/r2-02.glb` | 81 / 81 | 65 / 65 | 0 缺失 / 0 多余 |
| `boards/BOARD_05.glb` | `boards/r2-05.glb` | 91 / 91 | 73 / 73 | 0 缺失 / 0 多余 |
| `boards/BOARD_08.glb` | `boards/r2-08.glb` | 146 / 146 | 97 / 97 | 0 缺失 / 0 多余 |
| `boards/BOARD_09.glb` | `boards/r2-09.glb` | 116 / 116 | 92 / 92 | 0 缺失 / 0 多余 |

- 根节点均为 `BOARD_01 / 02 / 05 / 08 / 09`；五对 GLB 节点名集合完全一致，旧板与 R2 为重出的同一套几何。
- 新包 `props.json.boards` 只引用 `r2-manifest.json` 的 5 件 `r2-*.glb`；旧 `BOARD_*.glb` 未被 lab-next 引用。

## 2. 另一套低模来源（未进 props）

- `model-source/实验板/教材五项/Blender/01…09.blend` 与 `教材五项/GLB/` 是另一套教材低模版本，体积明显小于 R2 源 blend（如 02 为 828 KB vs R2 5407 KB）。
- 当前 props 包以 R2 桌面实训板为准；教材五项低模是否用于对照/替换，待产品评估，本轮不动作。

## 3. 08 板载实物器件说明

- `r2-08.glb` 几何内含板载固定 R1–R8、C1/C2、K1/K2；其电气参数已由 sim `PANEL_PASSIVES` 银行阻容与 08 电路映射覆盖，求解器不建模为独立元件。
- props 侧：`kits.08.components = [Cdiff]`（仿真器件），`kits.08.boardParts` = 12 件板载实物（R1–R8、C1、C2、K1、K2），与 `kit-data.ts` `KIT_BOARD_PARTS` 对齐。

## 4. 建议处置（待确认后执行）

1. lab-next 交付包只保留 `boards/r2-*.glb`，不再复制旧 `BOARD_*.glb`。
2. `apps/lab3d/game/assets/boards/BOARD_*.glb` 作为旧源留档，本轮只读不删；确认无引用后由产品决定归档/移除。
3. 教材五项低模是否纳入，单独立项评估，不影响当前 R2 板卡包。

核对脚本：`art/props/tools/compare_boards.js`（节点名集合 diff）、`inspect_old_boards.js`（数量/根节点清点）。
