# Lane 6 props 进度文件（器材资产接入）

> 代理：`s_000oiw2Gfoc` · 仓库：`G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab` · 分支：`deepseek/lab-rewrite`（工作树，未提交）
> 范围：`art/props/**`、`apps/lab-next/public/assets/props/**`、本文件。旧目录只读，未执行 git 操作，未派生子代理。
> 产品定位：真实大学实验课的课前云端预习模拟，模型与学校现场一致，器材真实、可读、可操作。

## 1. 做了什么

### 1.1 Wave 1：首版 props 包落盘（`apps/lab-next/public/assets/props/`）

| 路径 | 来源 | 说明 |
| --- | --- | --- |
| `trainer.glb` | 旧 `analog-v2/trainer.glb` | 模电箱 V2 |
| `case.glb` | 旧 `real-case/case.glb` | 蓝箱实验箱（real-case 流程） |
| `instruments/scope.glb` | 旧 `instruments/GDS-1102A-U.glb` | 固纬示波器 |
| `instruments/afg.glb` | 旧 `instruments/AFG-2005.glb` | 固纬函数发生器 |
| `instruments/psu.glb` | 旧 `classroom/INS_PSU.glb` | 直流电源 |
| `instruments/dmm.glb` | Blender 5.3 从 `model-source/仪器/台面器械/数字万用表.blend` 导出 | 数字万用表（旧资产无 GLB） |
| `instruments/millivolt.glb` | 旧 `classroom/INS_AC_MILLIVOLT.glb` | 交流毫伏表 |
| `kits/01.glb`、`02.glb`、`05.glb`、`08.glb`、`09.glb`、`UA741.glb` | 旧 `real-case/kits/` | 五套件 + 旧版套件芯片位模型（UA741.glb 未被 props.json 引用，仅磁盘归档） |
| `chips/uA741.glb` | Blender 从 `UQ_µA741_DIP8.blend` 导出 | DIP-8，几何丝印 `UA741CN`，缺口左 / 1 脚左前圆点，8 脚对齐 08.json |
| `tools/chip-clip.glb` | Blender 程序化建模（`tools/export_props.py`） | ESD 镊子式芯片夹 v2 |
| `trays/sample-tray.glb` | 旧 `PART_01_SAMPLE_TRAY.glb` | 样品托盘 |
| `trays/rc-substitution.glb` | 旧 `TRAY_RC_SUBSTITUTIONS.glb` | RC 元件替换托盘 |
| `props.json` | `tools/build_props_json.mjs` 由旧 JSON 与 GLB extras 确定性生成 | 端口/控件/端子/显示面/芯片/芯座/工具/导线/板卡清单 |

### 1.2 Wave 2：导线/夹子、R2 板卡、对位复核、材质归一化

- **探头/导线/夹子（leads，现 15 件）**：从 `Test_Leads.blend` 逐资产导出到 `props/leads/`，
  写入 `leads-manifest.json`（id/type/color/channel/glb/anchors/lengthHintMm/objects），
  并并入 `props.json.leads`。含示波器 CH1/CH2 BNC 探头（带地夹）、万用表红/黑探针、
  红/黑鳄鱼夹、红/黑/蓝/灰/黄香蕉线、BNC breakout/patch、BNC T 头、探头支架。
- **实训板 R2（boards，5 件）**：从 `实训板R2/` 五个 blend 导出到 `props/boards/`，
  写入 `r2-manifest.json`（id/glb/sourceBlend/anchors/objects），并入 `props.json.boards`。
  与 `kits/`（蓝箱可插装课程模块）的关系已探明：R2 是旧版独立桌面实训板，旧
  `boards/BOARD_*.glb` 即同源导出；新包以 R2 重出版为准，旧板去留待产品评估。
- **psu/dmm 面板控件对位复核**：解析 GLB 节点 extras 与局部坐标后修正 props.json。
  - PSU：voltage→`Ribbed adjustment knob.009`、psuOn→`Tactile key.042`、
    negativeVoltage→`Ribbed adjustment knob.008`（glb-inferred）；negOn 源 blend 无网格，
    标 `missingMesh:true`、node=null；显示窗 `Tinted display window`；端子 bore.004=−、.005=GND、.006=+。
  - DMM：dmmMode→`Range detent knob`/`Selection grip`（gameKey）；四个按钮 gameKey 已对位——
    dmmHold→`Function button`、dmmRange→`Function button.001`(RANGE)、dmmRel→`Function button.002`、
    dmmHz→`Function button.003`(Hz)；端子 black=COM→`Lead cavity.002`、red=VΩHz→`Lead cavity.003`；
    显示面 `LCD glass`。
- **材质归一化**：新增 `tools/materials.py`，按材质名关键词分类并统一 Principled 响应参数——
  金属 0.90/0.25、塑料 0.45、橡胶/弹性体 0.80、玻璃 0.12（transmission 1.0）、丝印 0.60；
  已应用于新导出的 dmm / leads / boards / chip / clip。旧复制 GLB（trainer/case/scope/afg/psu/millivolt/kits/trays）材质仍为旧版，列入后续排期。
- **近景自检预览**：`art/props/previews/uA741.png`（黑壳、UA741CN 可读、DIP-8 副标、1 脚圆点可见、8 脚露出）；
  `art/props/previews/chip-clip.png`（ESD 镊子式夹，暗红握把分叉、金属钳臂前伸、尾部铰链 barrel）。

### 1.2b Wave 3 受控 Blender 执行记录（2026-12-22 v2，Lane 5 已释放）

纪律：每个任务前 Preflight PASS 且 blender 进程 0；单进程单任务；`-t 4`；仅 Workbench 720p 自检，无 Cycles 成片；看门狗日志无 WARN/`STOPPED-blender-guard`。

| 任务 | 脚本 | 产出 | 结果 | 资源峰值 |
| --- | --- | --- | --- | --- |
| A 芯片夹精修 | `tools/export_chip_clip.py` | `props/tools/chip-clip.glb`（22 节点 / 21 网格，根 extras tool/kind/envelopeMm）+ `previews/chip-clip.png` | 完成；夹臂分叉收敛、指垫防滑筋条、钳口镶片、尾部弹簧铰链 barrel + 三垫圈 + 枢轴销；`props.json` 引用 `tools/chip-clip.glb` 与 kind `esd_ic_tweezer` 不变 | Blender 工作集 ≈166 MB，可用内存 ≥6.8 GB，GPU 显存 ≈588 MB，温度 43–44°C |
| B DMM 按钮补全 | `tools/export_dmm.py` | `props/instruments/dmm.glb`（70 节点） | 完成；四按钮 gameKey 对位 dmmHold / dmmRange / dmmRel / dmmHz；`props.json` dmm controls 5、terminals 2 | 同上量级，单进程 |
| C 香蕉线蓝/灰/黄 | `tools/export_banana_colors.py`（Chief 批准：红/黑线克隆改色，同线材换色护套） | `props/leads/LEAD_BANANA_BLUE.glb`、`LEAD_BANANA_GRAY.glb`、`LEAD_BANANA_YELLOW.glb`（各 32 节点） | 完成；blue/yellow 克隆 red、gray 克隆 black，仅 jacket/boot/grip 塑料件改色（蓝 #1f5fbf / 灰 #6b7280 / 黄 #e0b400），金属接触件与弹簧保留镍色，长度/线径不变；根 extras 标 asset_id/leadId/color/type；manifest 追加 3 条，leads 12→15 | 单进程三件串行，量级同 A/B，结束 blender 0 |

Blender 任务全部结束后串行跑一次 Node 轻量校验：`build_props_json.mjs` → `validate-props.mjs`，结论 **missing=0 / extra=0**；glb.files 36，leads 15（149 anchors）。

### 1.2c Wave 5 D 批：旧复制 GLB 材质归一化（2026-12-22，Lane 6）

**路线结论**：源 blend 是整机/整场景未裁剪模型，与 props 包内精选 repack 不一致——开 blend 导出会丢 `gameKey/socketKey/instrumentControl/lcd` 等 extras、节点数暴涨（scope 16→313、trainer 20→842）。D 批统一走「旧 legacy GLB 导入 → `materials.normalize_all()` 材质归一化 → 导出」，几何/节点/extras 契约保持不变。锁：`tools/blender-lock.ps1`（lane6）；每任务 Preflight PASS；单进程单任务；`-t 4`；结束 blender 0；看门狗 0 WARN/0 STOPPED。

| target | 基线（字节/节点/网格/扩展） | 重出（字节/节点/网格/扩展） | 契约核对 |
| --- | --- | --- | --- |
| trainer | 6,452,776 / 20 / 12 / meshopt+specular | **跳过，保留基线** | legacy 为 meshopt 重打包；Blender 往返解码后 6.45MB→25.78MB（4× 膨胀、丢 meshopt），不可接受；已还原基线 meshopt GLB，本轮未改材质 |
| case | 6,431,628 / 90 / 90 / — | 6,559,548 / 90 / 90 / transmission | 节点/网格一致；无 extras（基线即无）；无 meshopt/Draco/WebP |
| scope | 4,014,192 / 16 / 12 / — | 4,159,260 / 16 / 12 / transmission | extras 全保留（gameKey/socketKey/instrumentControl/lcd/widthCm/…）；无压缩 |
| afg | 3,194,168 / 27 / 24 / — | 3,310,808 / 27 / 24 / — | extras 全保留（port/socketKey/gameKey/instrumentControl/lcd/…）；无压缩 |
| psu | 1,200,060 / 166 / 161 / clearcoat | 1,224,584 / 166 / 161 / clearcoat+transmission | extras 全保留（station/gameKey/source_mesh/panel_label/outward_axis/insertion_axis）；**源 blend 未核为同机型**：仅标 voltage/psuOn，缺 negativeVoltage/negOn 与 panel_label，未走 blend 重出，仅 legacy 材质归一化 |
| millivolt | 1,409,628 / 244 / 238 / — | 1,405,432 / 244 / 238 / — | extras 全保留（angle_at_zero/…/asset_id 等 10 键）；无压缩 |
| kit-01 | 956,644 / 1 / 1 / — | 967,148 / 1 / 1 / — | 节点/网格一致；无 extras |
| kit-02 | 1,570,920 / 2 / 2 / — | 1,620,096 / 2 / 2 / — | 节点/网格一致；无 extras |
| kit-05 | 1,667,604 / 3 / 3 / — | 1,699,740 / 3 / 3 / — | 节点/网格一致；无 extras |
| kit-08 | 1,908,324 / 3 / 3 / — | 1,940,008 / 3 / 3 / — | 节点/网格一致；无 extras |
| kit-09 | 2,076,868 / 1 / 1 / — | 2,144,232 / 1 / 1 / — | 节点/网格一致；无 extras |
| kit-ua741 | 38,120 / 1 / 1 / — | 38,108 / 1 / 1 / — | 归档件，props.json 未引用；节点/网格一致 |
| tray-sample | 118,004 / 41 / 15 / — | 114,716 / 41 / 15 / — | 节点/网格一致；无 extras |
| tray-rc | 340,412 / 68 / 47 / — | 329,908 / 68 / 47 / — | 节点/网格一致；无 extras |

压缩清点（D 后复核）：全包仅 `trainer.glb` 用 `EXT_meshopt_compression`（+specular，未改）；其余 13 件均未压缩；**无 Draco、无 WebP**。D 完成后串行跑一次 `build_props_json.mjs` → `validate-props.mjs`（本侧 + sim 侧），**missing=0 / extra=0**；props.json 键/锚点/extras 契约未改。

### 1.2d Wave 5 E 批：散件包 R / C / D / T（2026-12-22，Lane 6）

源 `model-source/实验板/散件/components_assets.blend`；脚本 `art/props/tools/export_discrete.py`，一件一进程；按前缀隔离分组（RES_/CAP_/DIODE_/TRANSISTOR_），材质归一化后导出；`IC_UA741` 已由 `chips/uA741.glb` 覆盖，不重复导出。锁 lane6；Preflight PASS；结束 blender 0；看门狗 0 WARN/0 STOPPED。

| 产物 GLB | 节点/网格 | 对象构成 | 字节 | 压缩 |
| --- | --- | --- | --- | --- |
| `discrete/discrete-resistor.glb` | 30 / 30 | RES_2K4（4 色环+本体+两端帽+两脚+丝印=10）、RES_100K_A（10）、RES_100K_B（10） | 582,552 | 无 meshopt/Draco/WebP |
| `discrete/discrete-capacitor.glb` | 8 / 8 | CAP_0.01uF_A（本体+两脚+丝印=4）、CAP_0.01uF_B（4） | 96,292 | 无压缩 |
| `discrete/discrete-diode.glb` | 5 / 5 | DIODE_1N4007（本体+阴极环+两脚+丝印） | 75,152 | 无压缩 |
| `discrete/discrete-transistor.glb` | 5 / 5 | TRANSISTOR_9011（本体+3 脚+丝印） | 95,480 | 无压缩 |

清单：`art/props/tools/discrete-manifest.json`（id/type/glb/anchors/objects）。E 批 GLB 先 staged；Wave 6 已接入 `props.json.discrete` 分区与消费链路（见 §1.2e）。当前 anchors 为空——散件插入定位标记（INSERT_POINT/TIP_INSERT_POINT）未纳入导出，留待对接补充。

### 1.2e Wave 6 散件分区接入（2026-12-22，Lane 6）

**接入设计（最小侵入、默认隐藏、按需显示）**：
- `props.json` 新增顶层 `discrete` 分区（additive，旧键/锚点/extras 契约不动）；builder `build_props_json.mjs` 读 `discrete-manifest.json` + 各 GLB 字节/网格数确定性生成。每条含 `id/type/glb/meshes/bytes/visibleByDefault/placement{anchorId,pos,note}/parts`。
- 消费链路：`propsStage.ts` 解析 `discrete`；`manifest.ts` 透传；`SceneApp.mountDiscrete()` 逐件 `loadGltf` 挂入 `propsGroup`，默认 `visibleByDefault:false`；公开 `showDiscrete(id)` / `hideDiscrete(id)` 控制显隐，探针 `__lab.discrete` 回读各件 `{visible}`。单件 GLB 失败记入 `failedAssets`，不阻塞 `__lab.ready`。
- 锚点坐标（Blender Z-up 米制，依据 `anchors.json` 台面布局平移到 chip.tray 左前方空位，避开 handout [5.55,4.52]、psu [5.88,4.26]、chip.clip [6.20,4.42]）：

| 散件 | placement.pos（Z-up） | 节点/网格 | 字节 |
| --- | --- | ---: | ---: |
| resistor | [5.34, 4.34, 0.7875] | 30 / 30 | 582,552 |
| capacitor | [5.46, 4.34, 0.7875] | 8 / 8 | 96,292 |
| diode | [5.34, 4.42, 0.7875] | 5 / 5 | 75,152 |
| transistor | [5.46, 4.42, 0.7875] | 5 / 5 | 95,480 |

**默认不显示**：五课 smoke/chipFlow/UCE 与现有流程不触发散件显示；未来课程/模块经 `__lab.app.showDiscrete(type)` 按需调用。回归校验脚本 `art/props/tools/validate_props_wave5.mjs`（D 14 + E 4 共 18 件：存在/合法/节点网格下限/extras 键/扩展合规/无外部 URI 与 WebP），结果 **PASS 18/18、FAIL 0、WARN 0**，报告 `art/props/WAVE5-PROPS-DIFF.md`。

### 1.3 props.json 结构（对齐 CONTRACT §1 与 §6.5）

- `trainer`：ports 354、controls 15、sockets 4、indicators 4（对齐 `analog-v2/geometry.json`）。
- `case`：ports 348、controls 23、indicators 25（对齐 `real-case/panel.json`）。
- `seats`：13 个 DIP 芯座（含 `UQ`，DIP-8，pin1Mark `front-left`），与 panel.json sockets 一一对应。
- `instruments`：
  - scope：controls 11、terminals 2、LCD `Live LCD`。
  - afg：controls 23、terminals 1、LCD。
  - psu：terminals 3（+ / − / GND），controls 4（voltage / psuOn / negativeVoltage / negOn，negOn missingMesh）。
  - dmm：controls 5（dmmMode + dmmHold / dmmRange / dmmRel / dmmHz 四按钮），terminals 2（red=VΩHz / black=COM），显示面 `LCD glass`。
  - millivolt：controls 2（range 旋钮、needle 指针），terminal 1（INPUT），显示面 `screen.main`。
- `kits`：01 节点 7 / 器件 2、02 节点 10 + 控件 1 / 器件 11、05 节点 13 + 控件 2 / 器件 15、08 节点 32 + 控件 2 / 器件 1（`Cdiff`，另 `boardParts` 板载实物 12 件）、09 节点 17 / 器件 17；芯片位引用 `UQ`。`components` 对齐 sim `KIT_COMPONENTS`（位号/类型/数值/端子，顺序一致）；`boardParts` 对齐 `KIT_BOARD_PARTS`（仅 08，板载不进仿真器件表）。
- `chips`：`uA741`（model/glb/silkscreen/notch/pin1Mark/package/pinCount/pins/initialSlot/seat）。
- `seats`：seatId/device/封装/pin1Mark/pos/pitch/bodyWidth/source。
- `tools.chipClip`：`tools/chip-clip.glb`，kind `esd_ic_tweezer`。
- `trays`：sample / rcSubstitution。
- `leads`：15 件（红/黑 + 蓝/灰/黄香蕉线，探头、鳄鱼夹、BNC 接头/探头/支架），type/color/channel/glb/lengthHintMm/anchors。
- `boards`：5 件，glb/sourceBlend/anchors/objects。
- `discrete`：4 件散件（resistor/capacitor/diode/transistor），id/type/glb/meshes/bytes/visibleByDefault/placement/parts；默认隐藏，`showDiscrete(id)` 按需显示。

### 1.4 资产加载说明（GLB 压缩 / 扩展、解码器、坐标帧与单位）

静态清点方法：读取每个 GLB JSON chunk 的 `extensionsUsed`（纯文件头信息，未跑 Blender / 构建 / 浏览器）。

| 分组 | 文件 | 压缩 / glTF 扩展 | 解码器要求 |
| --- | --- | --- | --- |
| 模电箱 | `trainer.glb` | **EXT_meshopt_compression**（另含 `KHR_materials_specular`） | **必须注册 MeshoptDecoder**：three `GLTFLoader.setMeshoptDecoder(MeshoptDecoder)`（`three/examples/jsm/libs/meshopt_decoder.module.js`）；未注册会加载失败/回退占位板（问题单 L7-021 / 阻塞 D3） |
| 蓝箱 | `case.glb` | 未压缩（无 meshopt / Draco） | 无需解码器 |
| 板卡 | `boards/r2-01.glb`、`r2-02.glb`、`r2-05.glb`、`r2-08.glb`、`r2-09.glb` | 未压缩 | 无需解码器 |
| 芯片 | `chips/uA741.glb` | 未压缩 | 无需解码器 |
| 仪器 | `instruments/scope.glb`、`afg.glb`、`millivolt.glb` | 未压缩 | 无需解码器 |
| 仪器 | `instruments/psu.glb` | 未压缩；`KHR_materials_clearcoat` | 无需解码器（标准材质扩展，three 内置支持） |
| 仪器 | `instruments/dmm.glb` | 未压缩；`KHR_materials_clearcoat` + `KHR_materials_transmission` | 无需解码器 |
| 套件 | `kits/01.glb`、`02.glb`、`05.glb`、`08.glb`、`09.glb`、`UA741.glb` | 未压缩 | 无需解码器 |
| 导线 | `leads/*.glb`（15 件） | 未压缩 | 无需解码器 |
| 工具 | `tools/chip-clip.glb` | 未压缩 | 无需解码器 |
| 托盘 | `trays/sample-tray.glb`、`rc-substitution.glb` | 未压缩 | 无需解码器 |
| 散件 | `discrete/discrete-resistor.glb`、`capacitor`、`diode`、`transistor.glb` | 未压缩 | 无需解码器 |

补充清点结论：

- 全部 props GLB **未使用 Draco**（`KHR_draco_mesh_compression` 无）；**未使用 WebP 纹理**（无 `EXT_texture_webp`）。
- `kits/UA741.glb` 为旧版套件芯片位模型，`props.json` 未引用，仅磁盘归档。

坐标帧 / 单位约定（加载器与场景摆放前需归一化，跨 lane 对接见 §5）：

- `trainer` / `case` / `kits` / `boards`：**米，Y-up**；坐标直接取自旧 `geometry.json` / `panel.json` / `kits/*.json`。
- 仪器 GLB 中 `source=glb-extras` 的控件 / 端子 / 显示面：**GLB 本地 Y-up**（Blender 导出 Y/Z 交换），`props.json` 记录节点局部坐标。
- `psu` / `dmm` 中 `source=device.js` 的控件：旧 `devices.js` 工作台**厘米 Z-up**，需 Lane 3 / Lane 5 归一化到场景坐标帧。
- `dmm.glb`、`chips/uA741.glb`、`tools/chip-clip.glb`、`leads/*`、`boards/*`：Blender 5.3 glTF Y-up 导出；与旧仪器 GLB 的 ×100 厘米换算加载约定是否一致，待 Lane 3 在加载器确认并标注。

## 2. 怎么验证

- 构建：`node art/props/tools/build_props_json.mjs`（确定性，可重跑）。
- 校验：`node art/props/tools/validate-props.mjs`，逐分区比对 props.json 与旧源 ID 集合：
  - `analog-v2/geometry.json`（trainer ports/controls）
  - `real-case/panel.json`（case ports/controls/indicators/seats）
  - `real-case/kits/*.json`（kit nodes/controls/chip）
  - 仪器 GLB extras（gameKey 控件 / socketKey 端子；psu/dmm 控件网格存在性，missingMesh 除外）
  - chips.seat 跨引用
  - leads 分区：ID 集合对齐 leads-manifest.json；每件 anchors 必须存在于对应 GLB 节点名
  - boards 分区：ID 集合对齐 r2-manifest.json；每件 anchors 必须存在于对应 GLB 节点名
  - kits 器件：`components` 位号/顺序对齐 `kit-components.json`（由 `sync-kit-components.mjs` 从 sim `kit-data.ts` 的 `KIT_COMPONENTS` 同步）；`boardParts` 对齐 `KIT_BOARD_PARTS`；sim 侧 `tests/sim/validate-props.ts` 复核无 components gap / extra-in-sim
  - GLB 文件落盘存在性
- Wave 5/6 回归：`node art/props/tools/validate_props_wave5.mjs`（D 14 + E 4 共 18 件：存在/GLB 合法/节点网格下限/extras 键/扩展合规/无外部 URI 与 WebP）；报告 `art/props/WAVE5-PROPS-DIFF.md`，退出码 0 表示全 PASS。
- 报告：`art/props/PORT-DIFF.md`；退出码 0 表示 0 缺失、0 多余。

## 3. 真实结果（校验输出）

- 结论：**全部对齐，差异 0**（missing=0，extra=0）。
- 数量汇总：

| 分区 | 旧源 | props |
| --- | ---: | ---: |
| trainer.ports | 354 | 354 |
| trainer.controls | 15 | 15 |
| case.ports | 348 | 348 |
| case.controls | 23 | 23 |
| case.indicators | 25 | 25 |
| seats | 13 | 13 |
| kits.01.nodes / controls | 7 / 0 | 7 / 0 |
| kits.02.nodes / controls | 10 / 1 | 10 / 1 |
| kits.05.nodes / controls | 13 / 2 | 13 / 2 |
| kits.08.nodes / controls | 32 / 2 | 32 / 2 |
| kits.09.nodes / controls | 17 / 0 | 17 / 0 |
| kits.01.components | 2 | 2 |
| kits.02.components | 11 | 11 |
| kits.05.components | 15 | 15 |
| kits.08.components / boardParts | 1 / 12 | 1 / 12 |
| kits.09.components | 17 | 17 |
| scope.controls / terminals | 11 / 2 | 11 / 2 |
| afg.controls / terminals | 23 / 1 | 23 / 1 |
| psu.terminals | 3 | 3 |
| psu.controls(mesh) | 4 | 4 |
| dmm.controls(gameKey) | 5 | 5 |
| dmm.controls(mesh) | 5 | 5 |
| millivolt.controls(needle) | 1 | 1 |
| chips.uA741.seatRef | 1 | 1 |
| leads.ids | 15 | 15 |
| leads.anchors | 149 | 149 |
| boards.ids | 5 | 5 |
| boards.anchors | 118 | 118 |
| discrete.ids | 4 | 4 |
| glb.files | 40 | 40 |

- 导出复核：`chips/uA741.glb`（4 节点 / 3 网格，根 extras 含 chipId、silkscreen、package、pinCount、notchSide、pins）；
  `tools/chip-clip.glb`（10 节点 / 9 网格，根 extras tool=chipClip）；
  `instruments/dmm.glb`（70 节点 / 70 网格，旋钮 gameKey=dmmMode 已保留）；
  leads 15 件对象数 25/32/32/32/32/32/47/36/29/29/37/37/59/59/28（蓝/灰/黄香蕉线各 32）；
  boards 5 件对象数 48/81/91/146/116。
- 材质抽查（GLB pbrMetallicRoughness）：金属件 met 0.90 / rough 0.25；塑料件 met 0 / rough 0.45；
  橡胶弹性体 rough 0.80；LCD 玻璃 rough 0.12；丝印/油墨 rough 0.60。

## 4. 缺口清单（Wave 2 之后）

1. **直流电源源 blend 已核对**：`model-source/仪器/台面器械/直流电源.blend` 与旧 `INS_PSU.glb` **未核为同机型**——blend 仅标 voltage/psuOn，缺 negativeVoltage/negOn 控件与 panel_label 标记；D 批未走 blend 重出，psu.glb 仅做 legacy 材质归一化；`negOn` 仍无对应网格（props.json 标 `missingMesh`）。
2. **万用表**：四个按钮已对位（dmmHold/dmmRange/dmmRel/dmmHz）；机身坐标为厘米 Z-up 源帧，待 Lane 3/5 归一化。
3. **散件包已接入 discrete 分区（E 批 + Wave 6）**：电阻 3 / 电容 2 / 二极管 1 / 三极管 1 四组 GLB 落 `props/discrete/`，清单 `discrete-manifest.json`，已并入 `props.json.discrete`；默认隐藏，`__lab.app.showDiscrete(type)` 按需显示。遗留：anchors 为空，散件插入定位标记（INSERT_POINT/TIP_INSERT_POINT）待对接补充。
4. **旧复制 GLB 材质精修（D 批已完成 13 件）**：case/scope/afg/psu/millivolt/kits 01/02/05/08/09/UA741/trays sample/rc 已走 legacy 导入材质归一化；**trainer 保留旧 meshopt repack 基线**（Blender 往返会 4× 膨胀，见 §1.2c），材质未在本轮改动。
5. **芯片夹已精修一轮**：钳口镶片/防滑筋条/弹簧铰链已补；真实 ESD 取放夹的细节造型待后续参考实物再磨。
6. **教材五项旧板**：`boards/BOARD_{01,02,05,08,09}.glb` 与 R2 同源，去留待产品评估。

## 5. 跨 lane 需求

- **Lane 3（应用骨架 / 3D 交互）**：
  - 汇总 manifest 读取 `props/props.json`；`chips` / `seats` / `tools` / `leads` / `boards` 结构已按 CONTRACT §6.5 落盘，可直接对接芯片抬起查看、夹持入座、探头接线交互。
  - 导线接线使用 leads 条目内 `anchors`（端头 tip、握把 grip、出线口 cable_exit、地夹 jaw_contact/ground_contact 等）定位端头与夹口；长度提示 `lengthHintMm` 仅供放线参考。
  - 坐标帧归一化：props.json 中 `source=glb-extras` 的仪器控件/端子为 GLB 本地 Y-up；`source=device.js` 的 psu/dmm 控件为工作台厘米 Z-up；trainer/case/kits/boards 为米 Y-up；leads/clip/chip 为 glTF Y-up。场景摆放与拾取命中前需要统一到场景坐标帧（帧标注见 `art/props/README.md` 第三节）。
  - dmm.glb、chips/uA741.glb、chip-clip.glb、leads/*、boards/* 为 Blender 5.3 glTF Y-up 导出，与旧仪器 GLB 加载约定（旧运行时按 ×100 厘米换算）是否一致，请 Lane 3 在加载器里确认并标注。
- **Lane 5（场景）**：托盘 / 芯座 / 芯片夹 / 探头支架的工位摆放锚点待与场景 anchors.json 对齐；uA741 初始槽位 `initialSlot=tray`，座位 `UQ`。
- **Lane 2（仿真）**：seats 封装类型与 1 脚方向已在 props.json 标注（UQ：DIP-8，pin1Mark front-left），供反向/偏位/松动判定使用。
- **Lane 7（验收）**：可按 PORT-DIFF.md 分区做 E2E 覆盖；剩余缺口（导线颜色、散件、旧复制 GLB 材质、芯片夹实物造型）不在本轮验收范围。

## 6. Wave 3 待补清单（待 Blender / 渲染放行后，本轮本地不执行）

> 以下各项均依赖 Blender 导出或重出 GLB；按 RESOURCE_POLICY.md，本地不得开 Blender / 跑导出脚本，待用户单独放行后再排期。

1. **旧复制 GLB 材质精修**：trainer / case / scope / afg / psu / millivolt / kits / trays 统一做金属 / 塑料 / 玻璃 / 丝印对比、法线与粗糙度增强，重出 GLB；props.json 节点 ID 保持不变。
2. ~~**香蕉线补色**：蓝/灰/黄香蕉线已完成（克隆红/黑线改色，入 `props.json.leads` 与 leads-manifest）。~~
3. **散件包**：按需建电阻 / 电容 / 二极管 / 三极管独立元件件模型与索引（当前未建包）。
4. ~~**芯片夹实物造型精修**：已由 A 轮完成（钳口镶片/防滑筋条/弹簧铰链）；后续实物细节参考再磨。~~
5. ~~**万用表按钮补齐**：已由 B 轮完成（dmmRange/dmmHz 已对位，controls 5）。~~
6. ~~**R2 板卡与旧 boards 去留评估**：静态结论见 `art/props/BOARD_DECOMMISSION.md`，五对节点名集合 0 差异；待产品确认归档。~~

### 6.1 Blender 排队清单（零资源准备，待 Chief 通知「Lane 5 已释放 Blender」后一次一任务启动）

纪律（RESOURCE_POLICY §6 v2）：每次启动前先跑 Preflight；统一 `-t 4`；同一时刻仅 1 个 Blender（Lane 5 优先）；先 720p Workbench 预览再成片；看门狗日志出现 `STOPPED-blender-guard` 立即停并报告。当前基线：blender 进程 0。

公共前置闸门（每个任务启动前执行）：

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\tools\resource-guard.ps1 -Preflight
```

Blender 可执行：`E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe`。

| 序 | 任务（价值排序） | 源 / 脚本 | 输出 GLB | 状态 / 风险 |
| --- | --- | --- | --- | --- |
| A | **芯片夹实物造型精修**（P0 点名：夹持/入座硬需求） | 程序化建模，单任务脚本 `art/props/tools/export_chip_clip.py` | `props/tools/chip-clip.glb`；预览 `art/props/previews/chip-clip.png` | ✅ 已完成（2026-12-22）；低风险，单进程 |
| B | **DMM `RANGE` / `Hz` 按钮补全** | `model-source/仪器/台面器械/数字万用表.blend`，单任务脚本 `art/props/tools/export_dmm.py` | `props/instruments/dmm.glb` | ✅ 已完成；dmmRange/dmmHz 已入 props.json，controls 5 |
| C | **香蕉线蓝 / 灰 / 黄**（Chief 批准克隆红/黑线改色） | `Test_Leads.blend` 红/黑香蕉线；单任务脚本 `art/props/tools/export_banana_colors.py` | `props/leads/LEAD_BANANA_BLUE.glb`、`LEAD_BANANA_GRAY.glb`、`LEAD_BANANA_YELLOW.glb` | ✅ 已完成（2026-12-22）；仅护套/握把/护套尾塑料改色，金属件保留；leads 12→15，校验 missing=0/extra=0 |
| D | **旧复制 GLB 材质精修（14 件，Wave 5 已完成 13 件）** | 单任务脚本 `art/props/tools/export_legacy_materials.py`，`--target <key> --source legacy` 一件一进程；注册表 14 件：trainer / case / scope / afg / psu / millivolt / kit-01/02/05/08/09 / kit-ua741 / tray-sample / tray-rc | `props/` 下对应 14 个旧复制 GLB | ✅ 2026-12-22：case/scope/afg/psu/millivolt/kits×6/trays×2 走 legacy 导入归一化，节点/网格/extras 契约核对一致（明细 §1.2c）；**trainer 跳过**（meshopt 往返 4× 膨胀，保留基线）；psu 源 blend 未核为同机型，未走 blend 重出。校验 missing=0/extra=0；无 Draco/WebP；教材五项低模 / 数电V2 等 4 件不纳入 |
| E | **散件包 R / C / D / T（Wave 5 出包 + Wave 6 接入分区）** | 源 `model-source/实验板/散件/components_assets.blend`；单任务脚本 `art/props/tools/export_discrete.py`，`--target resistor|capacitor|diode|transistor`，一件一进程；`IC_UA741` 已由 `chips/uA741.glb` 覆盖，不重复导出 | `props/discrete/discrete-{resistor,capacitor,diode,transistor}.glb` + `discrete-manifest.json` | ✅ 2026-12-22：4 组 GLB（电阻 30/电容 8/二极管 5/三极管 5 节点）+ manifest；Wave 6 已并入 `props.json.discrete` 并接入 `mountDiscrete`/`showDiscrete`/`hideDiscrete`，默认隐藏；无 meshopt/Draco/WebP；anchors 为空待补插入定位标记；回归 PASS 18/18 |
| F | **R2 与旧 boards 去留评估** | 静态文档 `art/props/BOARD_DECOMMISSION.md`，脚本 `compare_boards.js` / `inspect_old_boards.js` | 无 GLB | ✅ 静态核对完成：五对旧 BOARD_*.glb 与 R2 r2-*.glb 节点名集合 0 差异；建议 lab-next 只留 r2-*，旧板留档待产品确认；教材五项低模是否纳入另评 |

各任务 Blender 命令模板（`--noaudio` 在 Blender 5.3 不识别，已去掉；D/E 待建脚本后补）：

```powershell
# A 芯片夹（已完成）
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" --background --factory-startup -t 4 --python "G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\art\props\tools\export_chip_clip.py"

# B 万用表按钮（已完成）
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" --background --factory-startup -t 4 --python "G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\art\props\tools\export_dmm.py"

# C 香蕉线蓝/灰/黄（已完成，单进程三件串行）
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" --background --factory-startup -t 4 --python "G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\art\props\tools\export_banana_colors.py"

# D 旧复制 GLB 材质（备料完成；一件一进程，禁止批量合并；--list 可列注册表）
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" --background --factory-startup -t 4 --python "G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\art\props\tools\export_legacy_materials.py" -- --target trainer
# 其余 key：case / scope / afg / psu / millivolt / kit-01 / kit-02 / kit-05 / kit-08 / kit-09 / kit-ua741 / tray-sample / tray-rc

# D 前置：psu 同机型核对（只读 inspect，不导出/不渲染）
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" --background --factory-startup -t 4 --python "G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\art\props\tools\inspect_psu_source.py"

# E 散件包（备料完成；一件一进程）
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" --background --factory-startup -t 4 --python "G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\art\props\tools\export_discrete.py" -- --target resistor
# 其余 target：capacitor / diode / transistor
```

Blender 之后（非 Blender，需 MainAgent 批准串行跑）：`node art/props/tools/build_props_json.mjs` 重建索引，`node art/props/tools/validate-props.mjs` 复跑对齐校验，结果回写 PORT-DIFF.md。

待核对项：Wave 1 记录「直流电源无 model-source blend」，但源目录存在 `model-source/仪器/台面器械/直流电源.blend`；放行后先核对是否同一机型，再决定 D 是否重出 `psu.glb`。

## 7. 阻塞与本轮状态

- **Blender 已释放**：A/B/C 全部完成；本轮 Blender 进程单任务串行退出，结束后 blender 进程 0；看门狗日志全程 `ok`，无 WARN / `STOPPED-blender-guard`。
- 校验：`sync-kit-components.mjs` → `build_props_json.mjs` → `validate-props.mjs` 串行跑一次，**missing=0 / extra=0**，glb.files 40；leads 15（149 anchors）；kits.components 01×2 / 02×11 / 05×15 / 08×1（boardParts 12）/ 09×17；sim 侧 `tests/sim/validate-props.ts` 复核无 components gap、无 extra-in-sim；dmm controls 5、terminals 2。
- **D 批已完成（2026-12-22）**：13 件 legacy 材质归一化，节点/网格/extras 契约核对一致；trainer 保留 meshopt 基线（Blender 往返 4× 膨胀，不改）；psu 源 blend 未核为同机型，未走 blend 重出。D 后串行 `build_props_json.mjs` → `validate-props.mjs`（本侧 + sim 侧）**missing=0 / extra=0**；看门狗 0 WARN/0 STOPPED；Blender 已释放（进程 0）。
- **E 批 + Wave 6 接入完成（2026-12-22）**：R/C/D/T 四组 GLB → `props/discrete/` + `discrete-manifest.json`；已并入 `props.json.discrete`，接入 `mountDiscrete`/`showDiscrete`/`hideDiscrete`，默认隐藏，`__lab.app.showDiscrete(type)` 按需显示；回归 `validate_props_wave5.mjs` **PASS 18/18、FAIL 0、WARN 0**。遗留：anchors 为空，散件插入定位标记待对接补充；build/validate/tsc/ui 46/46/sim 65/65 本地通过。
- 待核对：其余无阻塞项。
- 命令备注：Blender 5.3 不识别 `--noaudio`（会被当成文件路径报错），模板命令使用 `--background --factory-startup -t 4 --python <脚本>`，不加 `--noaudio`。
