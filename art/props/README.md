# Lane 6 props 资产归档（Wave 1 + Wave 2）

本目录归档 Lane 6「器材资产接入」的源说明、导出脚本与校验结果。
最终可用 GLB 包与 `props.json` 落在 `apps/lab-next/public/assets/props/`。

## 目录

```
art/props/
├── README.md                 本文件：器材清单、来源、导出命令、节点说明、缺口
├── PORT-DIFF.md             端口/节点 ID 对齐校验报告（由 validate-props.mjs 生成）
├── scripts/
│   ├── legacy-export-analog-case.py   旧模电箱 GLB 导出脚本（参考归档）
│   └── legacy-export-instruments.py  旧仪器 GLB extras 注入脚本（参考归档）
└── tools/
    ├── blender_inspect.py    Blender 后台列出 blend 对象/尺寸
    ├── materials.py          材质分类归一化（金属/橡胶/塑料/玻璃/丝印）
    ├── export_props.py       Blender 5.3 导出 chip / dmm / chip-clip + 近景预览
    ├── export_leads.py       导出探头/香蕉线/鳄鱼夹/BNC 共 12 件，写 leads-manifest.json
    ├── export_r2.py          导出实训板 R2 五块板，写 r2-manifest.json
    ├── build_props_json.mjs  由旧 JSON 与 GLB extras 构建 props.json（确定性）
    └── validate-props.mjs    ID 集合对齐校验，输出 PORT-DIFF.md
```

## 一、器材清单与来源

### 1. 模电箱 V2（trainer）

| 项 | 内容 |
| --- | --- |
| 源 blend | `model-source/实验箱/模电V2/模拟电路实验系统_V2.0.blend` |
| 旧 GLB | `apps/lab3d/game/assets/analog-v2/trainer.glb` |
| 旧 JSON | `apps/lab3d/game/assets/analog-v2/geometry.json` |
| 新包 | `apps/lab-next/public/assets/props/trainer.glb` |
| 节点/端口 | ports 354，controls 15，sockets 4，indicators 4（全部与 geometry.json 对齐） |
| 缺口 | 材质为旧版导出；金属/塑料/玻璃/丝印对比与法线/粗糙度增强列入 Wave 2 |

### 2. 蓝箱实验箱（case，real-case 流程）

| 项 | 内容 |
| --- | --- |
| 源 blend | `model-source/实验箱/数电V2/数字电路实验系统_V2.0.blend`（panel.json 模型标注） |
| 旧 GLB | `apps/lab3d/game/assets/real-case/case.glb` |
| 旧 JSON | `apps/lab3d/game/assets/real-case/panel.json` |
| 新包 | `apps/lab-next/public/assets/props/case.glb` |
| 节点/端口 | ports 348，controls 23，indicators 25；seats 13（DIP 芯座） |
| 缺口 | 面板丝印与材质 Wave 2 精修 |

### 3. 套件 kits

| 套件 | 新包 GLB | 旧 JSON | 插接节点 | 控件 | 源 blend |
| --- | --- | --- | --- | --- | --- |
| 01 常用电子仪器 | `kits/01.glb` | `kits/01.json` | 7 | 0 | `model-source/实验板/蓝箱课程套件/Blender/08_课程实验模块.blend` 系列 |
| 02 单级共射 | `kits/02.glb` | `kits/02.json` | 10 | 1 | 同上 |
| 05 差分放大 | `kits/05.glb` | `kits/05.json` | 13 | 2 | 同上 |
| 08 运放线性应用 | `kits/08.glb` | `kits/08.json` | 32 | 2 | 同上；芯片位 `UQ` ← `UQ_µA741_DIP8.blend` |
| 09 RC 正弦波振荡 | `kits/09.glb` | `kits/09.json` | 17 | 0 | 同上 |
| UA741（旧版套件芯片位模型） | `kits/UA741.glb` | — | — | — | 蓝箱套件源 blend |

遗留教材五项板（旧桌面板，未纳入新 props 包，Wave 2 评估是否替换）：
`apps/lab3d/game/assets/boards/BOARD_{01,02,05,08,09}.glb`，源 `model-source/实验板/教材五项/`。

### 3b. 实训板 R2（boards，Wave 2 导出）

与 `kits/`（蓝箱可插装课程模块）不同，R2 是旧版独立桌面实训板；旧
`boards/BOARD_*.glb` 即由同一批 blend 导出。Wave 2 已从源 blend 重出五块：

| 板卡 | 新包 GLB | 源 blend | 接点锚点 | 对象数 |
| --- | --- | --- | ---: | ---: |
| r2-01 常用电子仪器 | `boards/r2-01.glb` | `实训板R2/01_常用电子仪器的使用.blend` | 11 | 48 |
| r2-02 单级共射放大 | `boards/r2-02.glb` | `实训板R2/02_单级共射放大电路.blend` | 16 | 81 |
| r2-05 差分放大 | `boards/r2-05.glb` | `实训板R2/05_差分放大电路.blend` | 18 | 91 |
| r2-08 运放线性应用 | `boards/r2-08.glb` | `实训板R2/08_运算放大电路的线性应用.blend` | 49 | 146 |
| r2-09 RC 正弦波振荡 | `boards/r2-09.glb` | `实训板R2/09_RC 正弦波振荡电路.blend` | 24 | 116 |

旧桌面板 `apps/lab3d/game/assets/boards/BOARD_{01,02,05,08,09}.glb` 与 R2 同源，
新包以 R2 重出版为准；旧板是否保留待产品评估。

### 4. 仪器

| 仪器 | 新包 GLB | 源 blend | 旧 GLB | 控件 / 端子 / 显示面 |
| --- | --- | --- | --- | --- |
| 示波器 GDS-1102A-U | `instruments/scope.glb` | `model-source/仪器/固纬/GDS-1102A-U.blend` | `instruments/GDS-1102A-U.glb` | controls 11（CH1/CH2/水平/触发/菜单等 gameKey），terminals 2（ch1/ch2 BNC），LCD `Live LCD` |
| 函数发生器 AFG-2005 | `instruments/afg.glb` | `model-source/仪器/固纬/AFG-2005.blend` | `instruments/AFG-2005.glb` | controls 23（waveform/duty/menu/旋钮/按键），terminals 1（output BNC），LCD |
| 直流电源 | `instruments/psu.glb` | model-source 无对应电源 blend（缺口） | `classroom/INS_PSU.glb` | terminals 3（+ / − / GND）；controls 4（voltage/psuOn/negativeVoltage/negOn，来自旧 `devices.js` 固定坐标） |
| 数字万用表 | `instruments/dmm.glb` | `model-source/仪器/台面器械/数字万用表.blend`；另见 `毫伏表与万用表/meters.blend`（VC9806+） | 旧资产无 GLB（Wave 1 由 Blender 导出） | controls：dmmMode（GLB gameKey），dmmHold/dmmRel（devices.js）；terminals 2（red=VΩHz / black=COM）；显示面 `LCD glass` |
| 交流毫伏表 | `instruments/millivolt.glb` | `model-source/实验室/场景与道具/03_仪表与线材/AC_Millivoltmeter.blend`；`毫伏表与万用表/meters.blend`（GVT-427B） | `classroom/INS_AC_MILLIVOLT.glb` | controls：range 旋钮 + needle 指针；terminals 1（INPUT）；显示面 `screen.main` |

### 4b. 探头 / 导线 / 夹子（leads，Wave 2 导出）

源 `model-source/实验室/场景与道具/03_仪表与线材/Test_Leads.blend`，
12 件已导出到 `props/leads/`，索引写入 `props.json.leads`（id/type/color/channel/glb/lengthHintMm/anchors）：

| id | 类型 | 颜色 / 通道 | GLB | 锚点数 |
| --- | --- | --- | --- | ---: |
| probe-ch1 | bnc_probe | 黑 / CH1 | `leads/LEAD_SCOPE_CH1.glb` | 15 |
| probe-ch2 | bnc_probe | 黑 / CH2 | `leads/LEAD_SCOPE_CH2.glb` | 15 |
| probe-dmm-red | multimeter_probe | 红 | `leads/LEAD_DMM_RED.glb` | 9 |
| probe-dmm-black | multimeter_probe | 黑 | `leads/LEAD_DMM_BLACK.glb` | 9 |
| clip-red | alligator_clip | 红 | `leads/LEAD_CLIP_RED.glb` | 10 |
| clip-black | alligator_clip | 黑 | `leads/LEAD_CLIP_BLACK.glb` | 10 |
| banana-red | banana_lead | 红 | `leads/LEAD_BANANA_RED.glb` | 9 |
| banana-black | banana_lead | 黑 | `leads/LEAD_BANANA_BLACK.glb` | 9 |
| bnc-breakout | bnc_breakout | 黑 | `leads/LEAD_BNC_BREAKOUT.glb` | 16 |
| bnc-patch | bnc_patch | 黑 | `leads/LEAD_BNC_PATCH.glb` | 9 |
| adapter-bnc-t | bnc_adapter | 黑 | `leads/ADAPTER_BNC_T.glb` | 7 |
| probe-rack | probe_rack | 黑 | `leads/RACK_PROBE.glb` | 4 |

缺口：源 blend 仅有红/黑香蕉线，蓝/灰/黄香蕉线待补；Lane 3 接线交互使用 anchors 定位端头/夹口。

### 5. 芯片（§6.5 chips）

| 芯片 | 新包 GLB | 封装 | 丝印 | 缺口/1 脚 | 引脚 |
| --- | --- | --- | --- | --- | --- |
| µA741 | `chips/uA741.glb` | DIP-8 | 几何丝印 `UA741CN` + `DIP-8` 副标 | 缺口左 / 1 脚左前圆点 | NULL1, INV, NON, VEE, NULL5, OUT, VCC, NC（对齐 08.json） |

近景自检：`art/props/previews/uA741.png`（黑壳、丝印可读、1 脚圆点可见、8 脚露出）。

### 6. 工具（§6.5 tools）

| 工具 | 新包 GLB | 说明 |
| --- | --- | --- |
| 芯片夹 `chipClip` | `tools/chip-clip.glb` | ESD 镊子式 IC 取放夹：两臂、防滑指垫、金属钳臂与钳口镶片、尾部弹簧铰链 barrel + 枢轴销；程序化建模，无实物参考 blend |

近景自检：`art/props/previews/chip-clip.png`。钳口镶片/指垫的细节对比在后续精修中加强。

### 7. 托盘 / 工位座

| 托盘 | 新包 GLB | 来源 |
| --- | --- | --- |
| 样品托盘 | `trays/sample-tray.glb` | `classroom/PART_01_SAMPLE_TRAY.glb` |
| RC 元件替换托盘 | `trays/rc-substitution.glb` | `classroom/TRAY_RC_SUBSTITUTIONS.glb` |

## 二、导出 / 构建 / 校验命令

```powershell
# 1. Blender 后台导出 chip / dmm / chip-clip（Blender 5.3，不在 PATH）
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" --background `
  --python art/props/tools/export_props.py

# 1b. 导出探头/导线/夹子 12 件（写 leads-manifest.json）
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" --background `
  --python art/props/tools/export_leads.py

# 1c. 导出实训板 R2 五块（写 r2-manifest.json）
& "E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe" --background `
  --python art/props/tools/export_r2.py

# 2. 由旧 JSON 与 GLB extras 构建 props.json（确定性，可重跑）
node art/props/tools/build_props_json.mjs

# 3. 对齐校验，结果写入 art/props/PORT-DIFF.md（0 缺失 / 0 多余退出码 0）
node art/props/tools/validate-props.mjs
```

其余 GLB（trainer / case / scope / afg / psu / millivolt / kits / trays）由已通过旧版
运行时验证的 GLB 直接复制；Wave 2 已对新导出的 dmm / leads / boards / chip / clip 跑过
材质归一化（`materials.py`：金属 0.90/0.25、塑料 0.45、橡胶 0.80、玻璃 0.12、丝印 0.60），
旧复制 GLB 的材质精修列入后续排期。

## 三、坐标帧说明（跨 lane 对齐注意）

- `trainer` / `case` / `kits`：米，Y-up，坐标直接取自旧 `geometry.json` / `panel.json` / `kits/*.json`。
- 仪器 GLB 中 `source=glb-extras` 的控件/端子/显示面：GLB 本地 Y-up（Blender 导出时 Y/Z 交换），旧运行时由网格包围盒计算拾取区；props.json 记录的是节点局部坐标。
- `psu` / `dmm` 中 `source=device.js` 的控件：旧 `devices.js` 工作台厘米 Z-up 坐标，场景摆放时需要 Lane 3 / Lane 5 做坐标归一化（见 `docs/deepseek/team/props.md` 跨 lane 需求）。
- `dmm.glb`、`chips/uA741.glb`、`tools/chip-clip.glb`：Blender 5.3 导出，glTF Y-up。

## 四、剩余缺口（Wave 2 之后）

1. 直流电源无 model-source blend，GLB 沿用旧 `INS_PSU.glb`；`negOn` 控件无对应网格（props.json 标 `missingMesh`）。
2. 万用表面板 gameKey 仅旋钮 `dmmMode`；HOLD/REL 按钮网格已对位，坐标取自 GLB 节点；`RANGE`/`Hz` 按钮旧流程未使用。
3. 香蕉线仅红/黑，蓝/灰/黄待补；其余独立元件件（电阻/电容/二极管/三极管散件）未建包。
4. 旧复制 GLB（trainer / case / scope / afg / psu / millivolt / kits / trays）材质仍为旧版，金属/塑料/玻璃/丝印对比与法线/粗糙度增强待排期。
5. 芯片夹为程序化模型，钳口镶片/指垫细节对比、实物造型待后续精修。
6. 旧桌面板 `boards/BOARD_*.glb` 与 R2 同源，去留待产品评估。
