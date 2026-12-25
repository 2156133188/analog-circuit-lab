# 模电实验室场景（Lane 5 / scene）

广东药科大学模拟电子技术实验室的程序化 3D 场景，Blender 5.3 后台构建，交付 `lab.glb` + `textures/` + `anchors.json`。

## 坐标系与单位

- 单位：**米**（Blender 场景单位制 METRIC，scale_length=1.0）。
- **Z 轴**：竖直向上（地面 z=0，层高 3.6m）。
- **X 轴**：沿教室长度方向（0 → 13）。
- **Y 轴**：指向教学墙（黑板所在墙 y≈10.3；门在 x≈1.0 侧，窗户在 x≈12.8 侧）。
- 设备槽位锚点的 `rot=[0,0,3.1416]` 表示面板朝向 +Y（学生入座侧）。
- **前端 Three.js 坐标换算**（glTF 约定 Y-up）：`posThree = [x, z, -y]`；Blender 绕 Z 轴转角 θ → Three.js 绕 Y 轴转角 `rz = θ`。`anchors.json` 顶层已写 `coordinateSystem:"blender-z-up"` 与 `threeConversion` 说明；锚点数值保持 Blender Z-up 原值不变，由 Lane 3 按此换算。

## 目录产物

| 路径 | 说明 |
| --- | --- |
| `build_scene.py` | 场景构建脚本：房间/桌椅/工位仪器/墙面信息/灯光/相机/GLB 导出 |
| `render_final.py` | 多机位批量渲染脚本（`-- hero` / `-- g1` / `-- g2`；Wave 2 起受控单机位改用 `render_one.py`） |
| `render_one.py` | 单机位渲染脚本：`-- <camera> <out.png> <rx> <ry> <spp>`，一次进程只出一张 |
| `make_textures.ps1` | 生成投影/标牌/挂图/实验箱丝印贴图 |
| `make_handout.ps1` | 生成实验讲义/报告纸贴图 |
| `make_blackboards.ps1` | 生成五课黑板变体 PNG（01/02/05/08/09） |
| `lab.blend` | 最终 Blender 工程存档 |
| `lab.glb` | 交付 glTF 2.0 模型（贴图内嵌；`textures/` 为同源备份副本） |
| `textures/` | 全部 PNG 贴图；`textures/blackboards/` 为五课黑板变体 |
| `render_*.png` | 已渲染机位成片（见下方机位清单） |

## 重建 / 渲染命令

Blender 不在 PATH，使用绝对路径：

受控纪律（RESOURCE_POLICY §6 v2）：每次启动 Blender 前先在仓库根跑 `tools/resource-guard.ps1 -Preflight`；统一 `-t 4`；同一时刻仅 1 个 Blender；显式 CUDA；先 1280×720 预览 Read 核图，再一次一个 1920×1080 机位，主视角 2560×1440 单独最后跑；出图即退出进程。

```powershell
# 1.（可选）重新生成贴图
pwsh -File make_textures.ps1 textures
pwsh -File make_handout.ps1
pwsh -File make_blackboards.ps1

# 2. 后台构建场景并导出 lab.blend / lab.glb
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" -t 4 -b -P build_scene.py

# 3. 单机位渲染（每次只出一张，进程结束后再开下一张）
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" -t 4 -b lab.blend -P render_one.py -- Cam_Bench_Closeup render_bench_closeup.png 1920 1080 112
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" -t 4 -b lab.blend -P render_one.py -- Cam_Scope_Closeup render_scope_closeup.png 1920 1080 112
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" -t 4 -b lab.blend -P render_one.py -- Cam_Main_FP render_fp_main.png 2560 1440 160
# 批量旧路径（不建议在受控时段使用）：render_final.py -- hero | g1 | g2
```

## 交付到前端仓库（已完成）

- `apps/lab-next/public/assets/lab/lab.glb`
- `apps/lab-next/public/assets/lab/textures/*`
- `apps/lab-next/public/assets/lab/anchors.json`

锚点清单（世界坐标，单位米）：`bench.seat`、`bench.camera`、`trainer.slot`、`psu.slot`、`afg.slot`、`scope.slot`、`millivolt.slot`、`dmm.slot`（扩展）、`handout.slot`、`report.slot`、`chip.tray`、`chip.clip`。锚点取自第 2 排（y=3.90）+Y 侧 x=6.50 工位，其余工位为该布局的平移重复。

## 机位清单

| 渲染图 | 机位 | 用途 |
| --- | --- | --- |
| `render_fp_main.png` / `render_fp_main_1080.png` | 主第一人称视角（入口侧望向教学墙） | 预习主场景 |
| `render_overview.png` | 斜向总览 | 房间布局/工位密度 |
| `render_aisle_forward.png` | 过道正视教学墙 | 黑板/投影/墙面信息 |
| `render_bench_closeup.png` | 工位近景（模电箱 V2 丝印 + 毫伏表/电源面板） | 桌面布置与丝印可读验证 |
| `render_scope_closeup.png` | 示波器近景（屏幕波形/旋钮/端子 + 万用表前景） | 仪器面板可读验证 |
| `render_teaching_wall.png` | 教学墙正面 | 黑板板书（模电主题） |
| `render_window_side.png` | 窗侧视角 | 夜景窗外与侧边工位 |

## Wave 1 已做的精修

- 桌面高光降低：台面板粗糙度 0.20→0.34、清漆层 0.55→0.20，保留顺滑真实材质，未做脏旧磨损。
- 工位按模电箱 V2 实际摆放重排：外侧前排模电箱 + 毫伏表 + 万用表 + 讲义/报告纸；内侧后排直流电源、信号源、示波器；每工位配防静电桌垫、芯片托盘、芯片夹停靠位。
- 黑板/投影/讲义全部改为模电主题：板书「单级共射放大电路」（Au、IC=βIB、Q 点、晶体管符号、vi/vo 波形）；投影为模电实验注意事项；讲义为单级共射放大实验报告；挂图改为模电实验项目清单。
- 新增器材原型：双路直流电源、函数信号发生器、交流毫伏表、防静电桌垫、芯片托盘（含 DIP 芯片）、ESD 芯片夹。

## Wave 2 已做的精修（2026-12-22）

- **锚点坐标系元数据**：`anchors.json` 顶层补 `coordinateSystem:"blender-z-up"` 与 `threeConversion:"posThree=[x,z,-y]; rotZBlender→rotYThree=rz"`；12 个锚点数值与最新工程世界坐标逐一核对一致（未改数值）。
- **近景景深减弱**：bench/scope 机位 DOF 光圈 4.0→10.0、聚焦距离按实测机位到目标设置；近景丝印/刻度/端子清晰可读（已逐张 Read 核图）。
- **讲义贴图重排**：字号缩小、长句拆两行、波形框全宽；右侧无裁切（已 Read 核图）。
- **五课黑板变体**：`textures/blackboards/` 导出 `board_01.png`（常用仪器使用）、`board_02.png`（单级共射）、`board_05.png`（差分放大）、`board_08.png`（运放线性应用）、`board_09.png`（RC 正弦波振荡）；前端可按课次切换。当前 GLB 内置板书为 board_02 共射版。
- **面板丝印补充**：PSU 标 CH1/CH2/V/A、AFG 标 SINE/OUT、MV 表盘标 mV（曲线文字贴在面板 -Y 侧）。
- **桌下线槽**：每排双侧全长线槽箱体 + 盖板。

## Wave 4 已做（2026-12-22，bmesh 合并）

- **静态重复网格 bmesh 合并**（严禁 `bpy.ops.object.join()`）：对 01 建筑 / 03 门窗 / 04 顶灯 / 05 台面 / 07 凳子 / 08 道具分区内的非交互网格，按共享 mesh datablock（phase1）与材质（phase2）用 bmesh 烘焙世界坐标合并为更少对象，保留材质槽、UV/法线；仪器、训练箱、套件、黑板、讲义、芯片托盘、锚点相关对象及相机/灯/曲线/字体不参与合并。
- **前后对比**：objects 10,014 → **8,010**（-20.0%）；mesh_objects 9,185 → **7,181**；评估三角 1,588,918 → **1,333,278**（-16.1%）；合并后分区对象数 01=12、03=15、04=18、05=18、07=74、08=39。
- **锚点复核**：8 个仪器/托盘/夹实例根节点世界坐标与 `anchors.json` 偏差 ≤0.001m，`ANCHOR CHECK: PASS`。
- **遗留三张成片已重渲**：`render_teaching_wall.png` / `render_overview.png` / `render_window_side.png` 按最新工程 720p 预览→1080p 串行重渲并 Read 自检通过。

## Wave 5 已做（2026-12-22，GLB 包体回落）

- **按 datablock 固化评估网格 + 恢复实例化**：新增 `bake_shared_modifiers()`，把依赖图评估网格（含 bevel/weighted-normal）按 mesh datablock 固化一次；工位实例共享同一 mesh，glTF 导出保持多 node 引用同一 mesh，消除修改器导致的逐实例评估网格扇出。锚点矩阵逐节点不变；仍未使用 `bpy.ops.object.join()`。
- **前后对比**：GLB 32,916,628 → **19,889,424 字节（18.97 MiB，−39.6%）**；GLB meshes 4,958 → **1,116**；跨工位共享 mesh 57 → **175**；仪器/占位几何 20.89 → **2.07 MB**。objects 8,010、mesh_objects 7,181 不变；评估三角 1,333,278 → 1,456,450（bevel 重新烘焙进几何，非减画质）。
- **复核**：`verify_anchors.py` 8 锚点偏差 ≤0.001m，`ANCHOR CHECK: PASS`；`inspect_scene.py` 分区对象数不变；`Cam_Overview` 1280×720 预览 Read 自检外观无退化（归档 `art/lab/renders/render_overview_w5_preview.png`）。构建退出码 0、`ALL DONE`；`lab.glb` 三方 SHA-256 一致（前缀 `5BA9CB7705B01FF`，19,889,424 B）。0 WARN / 0 STOPPED，Blender 进程退出、锁已释放。
- **诊断脚本**（非 Blender）：`diagnose_glb.py`（JSON/BIN 拆分、Top mesh 与贴图字节）、`diag_aggregate.py`（按 bucket 聚合）、`diag_inst.py`（仪器实例重复统计）、`diag_share.py`（node→mesh 共享核对）。

## 已知限制 / 待办

- **前端首帧尚未实测**：Wave5 已把 GLB 压到 18.97 MiB（≤30 MB、进入 20–25 MB 区间偏下）；合并环境几何约 10.4 MB 与 other 约 5.08 MB 为后续可优化面。06_Instruments 的 7,720 个程序化占位对象按契约受保护，待 Lane 6 正式 props 替换后再评估减面；未降贴图分辨率、未砍可见细节。
- 电源/信号源/毫伏表为程序化简化模型，面板丝印与端子细节待 Lane 6 正式 props 替换；当前近景可读屏幕、旋钮、端子与模电箱丝印。
- 窗外为程序化夜景楼群，未对接真实校园外景。
