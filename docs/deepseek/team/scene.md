# Lane 5 · scene（真实实验室场景）进度

状态：**Wave 4 收尾完成**（bmesh 合并静态重复网格降对象数；三张遗留成片按最新工程重渲；GLB/贴图/锚点已同步前端资产与归档）。
仓库分支：`deepseek/lab-rewrite`（工作树未切分支、未做 git add/commit/push/reset/clean/checkout）。

## 1. 做了什么

### 1.1 Wave 1 基线（保留结论）

- 桌面反光降低：台面板粗糙度 0.20→0.34、清漆层 0.55→0.20、清漆粗糙度 0.12→0.18；保留顺滑真实材质，未做脏旧/磨损。
- 工位按模电箱 V2 重排（4 排 × 双侧 × 5 工位 = 40 工位）：外侧前排（学生侧）模电箱 V2（桌垫之上）、交流毫伏表、数字万用表、讲义/报告纸、芯片托盘、芯片夹停靠位；内侧后排双路直流电源、函数信号发生器、双踪示波器；面板统一朝向学生入座侧。
- 黑板/投影/讲义/挂图由数电内容全部改为模电主题；新增程序化原型：直流电源、信号源、交流毫伏表、防静电桌垫、芯片托盘（含 DIP 芯片）、ESD 芯片夹。

### 1.2 Wave 2 本轮改动（2026-12-22）

1. **锚点坐标系元数据（P0）**：`anchors.json` 顶层补 `"coordinateSystem":"blender-z-up"`、`"threeConversion":"posThree=[x,z,-y]; rotZBlender→rotYThree=rz"`；12 个锚点数值与最新工程世界坐标逐一核对一致（未改数值），槽位 Y/Z 与 `build_scene.py` 工位常量匹配（外侧前排 fy=yc±0.62=4.52，内侧后排 ry=yc±0.36=4.26，台面 TOPZ=0.7875）。
2. **近景景深减弱（P0）**：bench/scope 机位 DOF 光圈 4.0→10.0，聚焦距离按实测机位到目标设置；座姿近景下模电箱丝印、仪器面板刻度、端子标识可读（已逐张 Read 核图）。
3. **讲义贴图右侧裁切修正（P1）**：字号缩小、长句拆两行、波形框改全宽；已 Read 核图，右侧无裁切，目的/器材/步骤/数据表/波形/小结完整。
4. **五课黑板变体（P1）**：`textures/blackboards/` 导出 5 版 PNG 供前端按课切换：`board_01.png`（常用电子仪器的使用）、`board_02.png`（单级共射放大电路，当前 GLB 内置板书）、`board_05.png`（差分放大电路）、`board_08.png`（运算放大器线性应用）、`board_09.png`（RC 正弦波振荡电路）。
5. **仪器面板丝印补充（P1）**：PSU 标 CH1/CH2/V/A、AFG 标 SINE/OUT、MV 表盘标 mV（曲线文字贴在面板 -Y 侧）。
6. **桌下线槽（P1）**：每排双侧全长线槽箱体 + 盖板。
7. **P2 降对象数尝试与回退（如实记录）**：`bpy.ops.object.join()` 逐实例合并在本机后台模式导致构建中止且不落盘（未产生 Traceback 落盘）；已回退为 no-op 空函数并保留说明注释。实例间 mesh datablock 已共享，GPU 几何未重复；复杂合并改走自定义 bmesh 路线，见第 7 节。

### 1.3 Wave 4 改动（2026-12-22，bmesh 合并 + 遗留成片重渲）

1. **静态重复网格 bmesh 合并（严禁 join 算子）**：在 `build_scene.py` 实现 `merge_static_meshes()`，对允许分区 `01_Architecture / 03_Doors_Windows / 04_Ceiling_Lights / 05_Benches / 07_Stools / 08_Props` 内的非交互网格：phase1 按共享 mesh datablock 合并确定性原型重复件，phase2 按材质合并剩余单件；顶点烘焙到世界坐标，保留材质槽、UV/法线。**保护对象**：仪器、训练箱、套件、黑板、讲义、芯片托盘、锚点相关对象，以及相机/灯/曲线/字体（不参与合并）。
2. **锚点世界坐标复核**：`verify_anchors.py` 对 8 个仪器/托盘/夹实例根节点（`TrainerV2_R / BenchPSU_R / SignalGen_R / Oscilloscope_R / Millivoltmeter_R / Multimeter_R / ChipTray_R / ChipClip_R`）比对 `anchors.json`，偏差 ≤0.001m，`ANCHOR CHECK: PASS`；讲义/报告为世界坐标烘焙的贴面片，按名义槽位核对。
3. **三张 Wave 1 遗留成片按最新工程重渲**：`render_teaching_wall.png`、`render_overview.png`、`render_window_side.png`，各走 720p 预览 → Read 自检 → 1080p 成片，墙面/台面/窗群/工位完整无缺失。

## 2. 怎么验证（命令与真实结果）

环境：Windows PowerShell 7.6.4；Blender 5.3 `E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe`；RTX 2080S 8GB，CUDA（OptiX 禁用）。
受控纪律（RESOURCE_POLICY §6 v2）：每次启动 Blender 前先在仓库根跑 `tools/resource-guard.ps1 -Preflight`；统一 `-t 4`；同一时刻仅 1 个 Blender；先 1280×720 预览 Read 核图，再一次一个 1920×1080 机位，主视角 2560×1440 单独最后跑；出图即退出进程。

```powershell
# 启动前门禁（仓库根）
pwsh -NoProfile -ExecutionPolicy Bypass -File tools\resource-guard.ps1 -Preflight

# 构建并导出 GLB
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" -t 4 -b -P build_scene.py

# 单机位渲染（每次进程只出一张；预览 720p 核图后再出成片）
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" -t 4 -b lab.blend -P render_one.py -- Cam_Bench_Closeup  render_bench_closeup.png  1920 1080 112
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" -t 4 -b lab.blend -P render_one.py -- Cam_Scope_Closeup   render_scope_closeup.png 1920 1080 112
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" -t 4 -b lab.blend -P render_one.py -- Cam_Main_FP        render_fp_main.png      2560 1440 160
```

### 2.1 构建真实结果

- `stations: 40; psu=40 afg=40 scope=40 mv=40 dmm=40 tray=40`；`stools: 35`。
- 合并日志：`MERGE: phase1 datablock groups=35 single-off phase2 groups=50 leftover singles=836`。
- `STATS: objects=8010 mesh_objects=7181 evaluated_triangles=1333278`；`exported glb: lab.glb`；`ALL DONE`，无 Traceback/构建错误。

**合并前后对比（Wave3 基线 → Wave4）**

| 指标 | 合并前 | 合并后 | 变化 |
| --- | --- | --- | --- |
| objects | 10,014 | 8,010 | -20.0% |
| mesh_objects | 9,185 | 7,181 | -21.8% |
| evaluated_triangles | 1,588,918 | 1,333,278 | -16.1% |
| 评估多边形（depsgraph） | 785,258 | 655,314 | -16.5% |
| GLB 字节 | 30,135,844（28.7 MiB） | 32,916,628（31.4 MiB） | **+9.2%（包体未降，见 §7）** |

合并后分区对象数：01=12、02=99（保护未动）、03=15、04=18、05=18、06=7720（保护未动）、07=74、08=39、09=15。

### 2.1b Wave 5 非 Blender 二进制诊断（`diagnose_glb.py` / `diag_aggregate.py` / `diag_inst.py` / `diag_share.py`）

方法：解析 GLB 12 字节头 + JSON chunk + BIN chunk，按 mesh/accessor 拆分顶点/索引/属性字节，按 image 拆分贴图字节；与 `lab.glb.bak-wave3`（30,135,844 B）逐 mesh 对比。

**全局指标（当前 lab.glb vs wave3）**

| 指标 | 当前（Wave4） | wave3 基线 | Δ |
| --- | --- | --- | --- |
| 文件字节 | 32,916,628（31.4 MiB） | 30,135,844（28.7 MiB） | +2,780,784（+9.2%） |
| BIN chunk | 28,633 KB | 24,807 KB | +3,826 KB |
| nodes | 7,971 | 9,975 | -2,004 |
| meshes（primitives） | 4,958 | 6,622 | -1,664 |
| accessors / bufferViews | 10,137 / 10,145 | 13,428 / 13,436 | -3,291 / -3,291 |
| 几何合计（pos+idx+attr） | 32,938 KB | 31,077 KB | +1,905 KB |
| POSITION 顶点字节 | 11,918 KB | 11,874 KB | +44 KB（基本不变） |
| INDEX 索引字节 | 6,609 KB | 7,115 KB | -506 KB |
| 其他属性（UV/法线/颜色） | 14,411 KB | 12,088 KB | **+2,323 KB（合并烘焙重复属性是主因）** |
| images / materials / animations | 8 / 95 / 0 | 8 / 95 / 0 | 无变化 |

**几何按 bucket 拆分（当前，按字节排序）**

| bucket | meshes | 顶点 | 字节 | 占几何 |
| --- | --- | --- | --- | --- |
| 仪器/芯片占位（osc 6.60 + cc 4.12 + mm 3.31 + psu 3.00 + afg 1.79 + mv 1.28 + tray 0.50 + clip 0.28 MB） | 4,738 | 约 80.4 万 | 20,889 KB | 63.4% |
| 合并环境网格（Merged_Env_* + Merged_st_*） | 51 | 291,612 | 10,690 KB | 32.5% |
| 板书文字（Chalk_*） | 34 | 24,868 | 936 KB | 2.8% |
| 其他环境/摆件（桌椅/门窗/灯/Poster/Laptop/纸/瓶等） | 165 | 约 17.0 万 | 约 423 KB | 1.3% |

**贴图字节（8 张内嵌 PNG；textures/ 13 张 + blackboards/ 5 版，当前内嵌与源目录一致）**

| 图片 | 字节 | 像素 |
| --- | --- | --- |
| tex_night | 167.9 KB | 1200×1600 |
| tex_slide | 81.9 KB | 1400×1050 |
| tex_handout | 76.4 KB | 1050×1485 |
| tex_poster1 | 56.6 KB | 900×1220 |
| tex_case_label | 55.1 KB | 1600×960 |
| tex_poster2 | 25.0 KB | 800×560 |
| tex_warning | 14.1 KB | 640×640 |
| tex_exit | 8.1 KB | 1000×360 |
| 贴图合计 | 约 485 KB（占文件 1.5%） | — |

**实例化复用核对（glTF node→mesh 引用）**

- 当前 7,181 个带网格节点仅引用 4,958 个 mesh；其中只有 **57 个 mesh 被 40 个节点共享**（PSU 标签/LED/数码管/接线柱等），其余约 4,900 个仪器 mesh 各对应 1 个节点——同一原型部件被 40 个工位各复制了一份显式网格。
- 仪器占位 mesh 在 wave3 与当前完全同构（4,737→4,738，20,879→20,889 KB），说明**主体重复不是 Wave4 合并造成，而是原型实例化阶段就未复用 mesh datablock**；Wave4 合并的增量 +1.9 MB 主要来自环境装饰被烘焙成显式顶点、UV/法线/颜色属性重复写入（+2.32 MB 属性），并丢失未应用的 bevel 修改器（外观风险）。
- 06_Instruments 在 GLB 中对应 5,240 个节点；保护未合并。

**根因与改进方向（待持 Blender 锁后执行）**

1. **恢复/补齐 datablock 实例化（收益最大、不改外观）**：仪器原型部件在工位复制时显式共享同一 mesh datablock，glTF 导出保持多 node 引用同一 mesh，不把 40 份实例烘成显式顶点；锚点根节点矩阵保持逐节点不变。
2. **合并前先应用修改器 + 焊接去重**：bevel/weighted-normal 先应用再 bmesh；焊接重合顶点、去孤立/重复顶点；保留 UV/法线/颜色属性；仅对真正唯一的静态装饰按材质合并，不再烘焙重复件。
3. **贴图无损优化（收益小，先测占比）**：像素完全一致的 oxipng 级重编码；不肉眼可见降画质，不贸然降分辨率。
4. **若仍 >30 MB**：精简仪器占位件内部不可见重复细节（背面/隐藏内部），外观件（面板/旋钮/屏幕/端子）保留，不砍画质。

### 2.1c Wave 5 优化落地结果（持锁 Blender，已复核）

| 指标 | Wave4 基线 | Wave5 最终 | 变化 |
| --- | --- | --- | --- |
| objects | 8,010 | 8,010 | 0 |
| mesh_objects | 7,181 | 7,181 | 0 |
| evaluated_triangles（loop 三角） | 1,333,278 | 1,456,450 | +9.2%（bevel/weighted-normal 修改器重新烘焙进合并与仪器几何，非减画质） |
| GLB 字节 | 32,916,628（31.4 MiB） | **19,889,424（18.97 MiB）** | **−13,027,204（−39.6%）**；较 wave3 30,135,844 −1.05 MB（−3.5%） |
| GLB meshes（primitives） | 4,958 | 1,116 | −77.5% |
| 跨工位共享 mesh（被 40 节点引用） | 57 | 175 | +118 |
| 仪器/占位几何 | 20,889 KB | 2,072 KB | −90.1% |
| 合并环境几何（Merged_Env/st） | 10,690 KB | 10,690 KB | 未动（Wave4 烘焙装饰） |
| 内嵌贴图合计 | 约 485 KB | 约 485 KB | 未动 |

**落地改动**

1. `bake_shared_modifiers()`：按 mesh datablock 把依赖图评估网格（含 bevel/weighted-normal）固化一次；工位实例共享同一 datablock，glTF 导出保持多 node 引用同一 mesh，消除修改器导致的逐实例评估网格扇出。锚点根节点矩阵逐节点不变。
2. 合并沿用 Wave4 自定义 bmesh 路线（**未使用 `bpy.ops.object.join()`**）；仪器/训练箱/套件/黑板/讲义/芯片托盘/锚点相关对象及相机/灯/曲线/字体仍受保护不合并。
3. 未降贴图分辨率、未做有损压缩；未砍占位件可见细节（面板/旋钮/屏幕/端子保留）。

**复核结论**

- `verify_anchors.py`：8 个仪器/托盘/夹实例根节点 OK，偏差 ≤0.001 m，`ANCHOR CHECK: PASS`。
- `inspect_scene.py`：分区 01=12、02=99、03=15、04=18、05=18、06=7,720、07=74、08=39、09=15；distinct mesh datablocks 356，mesh objects 7,181。
- `Cam_Overview` 1280×720 预览 Read 自检：4 排工位/仪器/凳子、黑板共射公式+BJT 符号+vi/vo 波形、投影、挂图、门、电箱、顶灯完整；无黑屏/缺件，倒角/旋钮/屏幕保留，外观无退化。预览归档：`art/lab/renders/render_overview_w5_preview.png`（1280×720）；1080p `render_overview.png` 沿用现有成片，本轮不重渲。
- 构建退出码 **0**、`ALL DONE`，无 Traceback；`lab.glb` 工作目录 / `apps/lab-next/public/assets/lab/` / `art/lab/` 三方 SHA-256 一致（前缀 `5BA9CB7705B01FF`，19,889,424 B）。
- 资源：全程 0 条 `WARN`、0 条 `STOPPED-blender-guard`；Blender 进程已退出（blender_procs=0），`blender.lock` 已 Release（FREE）。

### 2.2 渲染真实结果（本轮重渲）

| 机位 | 文件 | 分辨率 | spp | 进程耗时 | Read 自检结论 |
| --- | --- | --- | --- | --- | --- |
| 工位近景 | `render_bench_closeup.png` | 1920×1080 | 112 | 57.1s（720p 预览 15.7s） | 模电箱铭牌「模拟电路实验系统 / 模拟电子技术·实验教学仪器 V2.0」清晰可读；左侧电源旋钮、右侧仪器开关入镜；无黑屏灰屏 |
| 示波器近景 | `render_scope_closeup.png` | 1920×1080 | 112 | 58.4s（720p 预览 16.0s） | 屏幕绿色正弦波形、6 个旋钮、端子/按钮可读；前景万用表 LCD 读数 12.6 可读；无虚化糊屏 |
| 主视角 1080p | `render_fp_main_1080.png` | 1920×1080 | 128 | 69.4s（720p 预览 17.3s） | 投影「实验注意事项」模电、黑板「单级共射放大电路」模电；4 排工位连贯，夜景窗外正常 |
| 主视角 hero | `render_fp_main.png` | 2560×1440 | 160 | 145.0s | 同 1080p 结论，高分辨率主场景；无黑屏 |
| 过道正视 | `render_aisle_forward.png` | 1920×1080 | 96 | 上一轮 23:56 重渲（本轮沿用） | 黑板/投影/挂图为模电内容 |
| 教学墙正面 | `render_teaching_wall.png` | 1920×1080 | 96 | 54.1s（720p 预览 16.3s） | 板书共射公式 Au/IC/Q 点、晶体管 b/c/e、vi/vo 反相波形清晰；左侧投影注意事项模电；工位仪器/示波器正常 |
| 斜向总览 | `render_overview.png` | 1920×1080 | 96 | 55.6s（720p 预览 15.4s） | 4 排工位/仪器/凳子连贯；远处黑板共射 + 投影注意事项；墙挂图/电箱/门正常 |
| 窗侧视角 | `render_window_side.png` | 1920×1080 | 96 | 47.1s（720p 预览 15.9s） | 夜景窗群与窗外灯火正常；台面仪器/示波器/凳子完整，无缺失 |

### 2.3 资源日志关键行（`docs/deepseek/team/resource-log.csv`）

- 门禁：多次 `preflight:PASS`（可用内存 ≥4GB、无 blender.exe）。
- 峰值（Wave 4 构建+渲染全程）：**Blender 工作集约 3.21 GB**；**GPU 显存峰值约 1.70 GB / 8 GB**，温度 47–58°C；可用内存低谷约 3.66 GB。
- 全程无 `WARN`、无 `STOPPED-blender-guard`；每步完成即退出进程，最后已确认无残留 blender.exe。

## 3. 产物大小

| 产物 | 路径（前端仓库内） | 大小 |
| --- | --- | --- |
| 场景 GLB | `apps/lab-next/public/assets/lab/lab.glb` | 19,889,424 字节（约 18.97 MiB，Wave5；三方 SHA-256 前缀 5BA9CB77） |
| 贴图目录 | `apps/lab-next/public/assets/lab/textures/`（含 `blackboards/` 5 版） | 13 张 PNG，合计 664,734 字节（约 0.63 MiB） |
| 锚点文件 | `apps/lab-next/public/assets/lab/anchors.json` | 2,510 字节，JSON 解析校验通过 |

- GLB 贴图内嵌；`textures/` 为同源备份副本。
- 工程存档 `lab.blend`（2.51 MB）、脚本、成片已归档到 `art/lab/`（见第 6 节）。

## 4. 锚点清单（世界坐标，单位米）

参考工位：第 2 排 yc=3.90，+Y 侧，bay x=6.50；Z 竖直向上，Y 指向教学墙（黑板墙 y≈10.3）。
**坐标系**：`coordinateSystem:"blender-z-up"`；**前端换算**：`posThree=[x,z,-y]`，Blender 绕 Z 轴转角 θ → Three.js 绕 Y 轴转角 `rz=θ`（锚点数值保持 Blender 原值，由 Lane 3 按此换算）。

| 锚点 ID | pos [x,y,z] | rot [x,y,z] | 说明 |
| --- | --- | --- | --- |
| `bench.seat` | [6.20, 4.90, 0.49] | [0,0,0] | 凳子座面/入座点 |
| `bench.camera` | [6.20, 4.78, 1.28] | [0,0,0] | 座姿视线参考点（眼高 1.28m） |
| `trainer.slot` | [6.20, 4.52, 0.7915] | [0,0,3.1416] | 模电箱 V2 箱位（桌垫之上） |
| `psu.slot` | [5.88, 4.26, 0.7875] | [0,0,3.1416] | 双路直流稳压电源 |
| `afg.slot` | [6.40, 4.26, 0.7875] | [0,0,3.1416] | 函数/信号发生器 |
| `scope.slot` | [6.95, 4.26, 0.7875] | [0,0,3.1416] | 双踪示波器 |
| `millivolt.slot` | [6.65, 4.52, 0.7875] | [0,0,3.1416] | 交流毫伏表 |
| `dmm.slot` | [7.16, 4.52, 0.7875] | [0,0,3.1416] | 数字万用表（扩展锚点） |
| `handout.slot` | [5.55, 4.52, 0.789] | [0,0,0] | 讲义/指导纸放置点 |
| `report.slot` | [7.34, 4.52, 0.789] | [0,0,0] | 实验报告纸放置点 |
| `chip.tray` | [5.70, 4.52, 0.7875] | [0,0,0] | 芯片托盘/散件放置点（契约 §6.5） |
| `chip.clip` | [6.20, 4.42, 0.7915] | [0,0,0] | 芯片夹停靠位（契约 §6.5） |

## 5. 渲染机位成片

归档目录：`art/lab/renders/`；工作目录：`lab-blender/render_*.png`。

| 文件 | 机位 | 本轮状态 / 核验结论 |
| --- | --- | --- |
| `render_fp_main.png` | 主第一人称 2560×1440 | **本轮重渲**：模电投影 + 模电黑板，工位连贯，非黑屏 |
| `render_fp_main_1080.png` | 主第一人称 1920×1080 | **本轮重渲**：同上 |
| `render_bench_closeup.png` | 工位近景 | **本轮重渲**：模电箱丝印/铭牌可读，面板旋钮入镜 |
| `render_scope_closeup.png` | 示波器近景 | **本轮重渲**：波形/旋钮/端子/万用表读数可读 |
| `render_aisle_forward.png` | 过道正视教学墙 | 上一轮 23:56 重渲，本轮沿用；模电内容 |
| `render_teaching_wall.png` | 教学墙正面 | **Wave 4 重渲**：板书共射公式/晶体管符号/vi-vo 波形清晰，投影模电，工位正常 |
| `render_overview.png` | 斜向总览 | **Wave 4 重渲**：4 排工位/仪器/凳子连贯，黑板共射 + 投影注意事项，墙挂图/电箱/门正常 |
| `render_window_side.png` | 窗侧视角 | **Wave 4 重渲**：夜景窗群与窗外灯火正常，台面仪器/示波器/凳子完整 |

## 6. 归档位置（art/lab）与前端资产同步

- `art/lab/scripts/`：`build_scene.py`、`render_one.py`、`render_final.py`、`inspect_scene.py`（对象分布检查）、`verify_anchors.py`（锚点世界坐标核对）、`make_textures.ps1`、`make_handout.ps1`、`make_blackboards.ps1`
- `art/lab/blend/lab.blend`：工程存档
- `art/lab/lab.glb`：GLB 副本（与前端资产、工作目录三方 SHA-256 一致）
- `art/lab/textures/`：13 张贴图（含 `blackboards/`）
- `art/lab/renders/`：8 张成片（Wave 2 近景/主视角 5 张 + Wave 4 教学墙/总览/窗侧 3 张）
- `art/lab/anchors.json`：锚点副本
- 前端资产 `apps/lab-next/public/assets/lab/`：`lab.glb`、`textures/`（含 `blackboards/`）、`anchors.json` 已与工作目录对齐核对（本轮模型有更新，已重新导出同步；未改模型的资产只核对不重导出）。

## 7. 下一步 / 未完成项

1. **P2 性能（Wave5 已回落，见 §2.1c）**：GLB 32,916,628→19,889,424 字节（31.4→18.97 MiB，−39.6%，已 ≤30 MB 并进入 20–25 MB 区间偏下）；meshes 4,958→1,116，跨工位共享 mesh 57→175，仪器占位几何 20.89→2.07 MB。手段：按 datablock 固化评估网格（保留 bevel）、工位实例共享 mesh 恢复 glTF 实例化；未降贴图分辨率、未砍可见细节。锚点偏差 ≤0.001 m，overview 720p 外观无退化。前端 3s 首帧目标**尚未在前端实测**。剩余可优化：合并环境几何 10.4 MB（Wave4 烘焙装饰）与 other 5.08 MB；待 Lane 6 正式 props 替换 06 占位后可再评估。
2. **三张遗留成片已重渲**：`render_teaching_wall.png` / `render_overview.png` / `render_window_side.png` 已按最新工程 720p→1080p 重渲并 Read 自检通过。
3. **器材模型替换**：Lane 6 正式 props（trainer/scope/afg/psu/dmm/millivolt/chips/chipClip/trays）到位后替换当前程序化原型，锚点坐标保持不变。
4. **窗外外景**：当前为程序化夜景楼群，未对接真实校园外景。
5. **黑板变体接入**：前端按课次切换 `textures/blackboards/board_01/02/05/08/09.png`；当前 GLB 内置为 board_02 共射版。

## 8. 跨 lane 需求

- **Lane 3 / 前端**：读取 `anchors.json` 驱动入座点与镜头；坐标按顶层 `threeConversion` 换算（posThree=[x,z,-y]，rz=θ）；`chip.tray` / `chip.clip` 供 §6.5 芯片取放交互（inspect/clamp/align/seat/eject）。
- **Lane 6（props）**：正式模型需与上述槽位尺寸/朝向匹配；`props.json` 的 `chips/seats/tools/trays` 坐标以本 anchors 为基准；芯片 seat 节点落在 `trainer.slot` 台面范围内；提供 `chip-clip.glb` 对应 `chip.clip` 停靠位。
- **Lane 2（材质/贴图）**：替换材质时保持现有锚点与工位布局；如调整台面板粗糙度，先在近景机位复核反光。

## 9. 阻塞

- 无硬阻塞。
- 待办依赖：Lane 6 正式器材模型与芯片资产；前端 anchors 读取与芯片交互联调；前端 3s 首帧实测（Wave5 已把 GLB 压到 18.97 MB，环境烘焙几何与 06 占位待后续随 Lane 6 模型再优化）。
