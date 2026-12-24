# FINAL_ACCEPTANCE · 最终验收报告（定稿）

> 项目：广东药科大学「模拟电子技术实验室」3A 级第一人称模电课前预习模拟器（`apps/lab-next`）
> 分支：`deepseek/lab-rewrite`（`origin/main` 基线 `9936f92`，全程未触碰 `main`）
> 最终交付提交：`56e366e`（源码，`d9126b6` 1366×768 hotfix + 本轮 PSU 引线/自动演示上电/08 芯座状态修复）；本报告随后的文档提交为同分支 HEAD。
> 验收日期：2026-12-22（UTC+8）
> 结论：**通过（DONE）**——完成标准 8 项全部满足，持续任务可停止。

---

## 1. 交付与入口

| 项 | 位置 | 说明 |
|---|---|---|
| 应用源码 | `apps/lab-next/` | React + Three.js + Vite 5 + TS 5.6；五课 01/02/05/08/09；引导/自由/自动演示三模式；报告与判分；芯片 12 状态全交互 |
| 一键预览 | 仓库根 `tools/preview-lab-next.ps1`（Windows）/ `tools/preview-lab-next.sh`（macOS/Linux） | 检查 Node/npm → 必要时安装依赖 → `npm run build` → `npm run preview`，终端打印 `http://127.0.0.1:<port>/` |
| 手动打开 | `cd apps/lab-next && npm install && npm run dev`（默认 `http://localhost:5193`，直达 `?lab=02`）或 `npm run build && npm run preview` | 纯前端静态、无后端/无 Key/无需联网（依赖安装后）；Node 22 LTS；浏览器需 WebGL 2 |
| 使用说明 | `docs/deepseek/DELIVERY.md` | 本地预览、静态托管、功能地图、5 分钟走查、FAQ |
| 验收细表 | `docs/deepseek/FINAL_ACCEPTANCE.md` | 七章验收清单（G1–G10、人工脚本 A–D、已知限制） |
| 云端证据 | `docs/deepseek/qa/cloud-runs/2026-12-22/` | `result.json`、8 份门禁日志、`shots/` 21 张最终截图 |

## 2. 自动化门禁（云主机 vm 实跑，2026-12-22）

| # | 门禁 | 命令 | 实测结果 | 日志 |
|---|---|---|---|---|
| 1 | 旧版回归 | `npm run check:analog` | exit 0，01/02/05/08/09 全绿 | `check-analog.log` |
| 2 | sim 单测 | `node apps/lab-next/tests/sim/build.mjs && node --test apps/lab-next/tests/sim/dist/*.test.js` | **69/69 pass**（原 67 + 新增 `auto-power.test.ts` 2 条：02 PSU 引线上电 UCE、08 芯座状态/双电源） | `sim-tests.log` |
| 3 | props 校验 | `node apps/lab-next/tests/sim/build-validate.mjs && node apps/lab-next/tests/sim/dist/validate-props.mjs` | exit 0，`missing=0`、`extra=0`，套件节点/芯座/芯片 ID 对齐 | `validate-props.log` |
| 4 | ui 单测 | `node apps/lab-next/tests/ui/run-tests.mjs` | **49/49 pass** | `ui-tests.log` |
| 5 | 构建 | `cd apps/lab-next && npm run build` | exit 0（`tsc --noEmit` 0 错 + vite build）：`dist/index.html` 6.03 kB、CSS 7.94 kB、JS 820.68 kB（gzip 231.25 kB） | `build.log` |
| 6 | 云端 E2E（preview 生产构建） | `PLAYWRIGHT_BROWSERS_PATH=/home/user/pw-browsers RUN_DATE=2026-12-22 E2E_READY_TIMEOUT=240000 node apps/lab-next/tests/e2e/run-e2e.mjs --server preview` | **`ok=true`、`failures=0`**：smoke **5/5**、chipFlow **15/15**（12 步 + 2 恢复 + 1 持久化）、layout **11/11**（1600×1000 六轮 + 1366×768 五轮）、uce **pass**、`pageErrors=0`、`requestFailed=0`、`badResponses=0`（favicon/404=0） | `result.json`、`server.log`、`shots/` |

E2E 关键真值（`result.json`）：

- **02 UCE**：`B=2.468 V`、`C=8.089 V`、`E=1.807 V` → `VCE=6.282 V ∈ [5.5,6.5]`、`VBE=0.661 V ∈ [0.55,0.75]`，`powered=true`；三模式入口 `guide/free/auto` 按钮全部可用，`free` 隐藏时间线、`guide` 显示时间线，自动演示第 2 步接好 PSU→KIT 引线后 `正电源 已上电`（截图 `shots/course-02-uce.png`）。
- **layout 11/11**：1600×1000 五课 + chipFlow 开始前 + 1366×768 五课全部无重叠/无溢出/对比度达标；1366×768 下 `#shell-hint top=calc(var(--hud-top)+220px)=276px`，读数卡（最高 08 六行，底约 232px）与芯片提示条不再相交。
- **chipFlow 15/15**：CHIP-01 查看丝印 → 02 夹持 → 03 对准 → 04 入座（未压紧）→ 05 压紧 `chipStatus.ok=true` → 06 拔出空座 → 07 反插 `chip_reversed` → 07b 恢复 → 08 插偏 `chip_misaligned` → 08b 恢复 → 09 未压紧 `chip_loose` → 10 更换芯片 → 11 Esc 取消恢复 → 12 复位重来 → persist-08 重进持久态。

## 3. 本轮修复（`56e366e`）

1. **PSU 引线真正接入仿真**：`network.ts` 的 `adaptInput` 识别 `device:'psu'` 端点（`+`→`psuPlus`、`GND`→`psuMinus`+`negCommon`、`−`→`negMinus`）；`powered` 判定改为按 `node(pin)` 与 `negMinus/negCommon` 对照，修复“引线已接但 `powered` 恒 false”。
2. **自动演示上电**：`AutoDemoStep` 新增可选 `leads`；02/05/08/09 自动演示供电步骤同步接好 PSU 引线到对应 KIT 端口（02: `J266.48`/`J103.232`；05: `J497.281`/`J412.420`/`J497.502`；08: `J478.571`/`J366.758`/`J552.648`；09: `J832.66`/`J865.212`）；新增 `leads:changed` 事件触发场景导线重绘。
3. **08 芯座状态始终回读**：去掉 `course==='08' && state.chip` 的默认空串门控；`chipStatus.UQ` 的 `ok` 与是否已上电解耦（已压紧入座即 `ok=true`，仅未上电时不并入运放模型）；移除 `uA741` 占位条目，`chipStatus.UQ` 成为唯一规范项。
4. **1366×768 布局**：≤800 高时 `#shell-hint` 下移到 `calc(var(--hud-top)+220px)`（276px），避开 08 六行读数卡底部（232px）。
5. **回归**：新增 `apps/lab-next/tests/sim/auto-power.test.ts`，固化 02 UCE 上电数值与 08 芯座四态/双电源断言。

## 4. 截图人工复核（MainAgent 已逐张查看）

| 截图 | 复核结论 |
|---|---|
| `shots/course-01.png` | 1600×1000：左侧引导 6 张深色实底卡片文字清晰、右侧读数卡与芯片提示条上下分离无重叠、顶栏右上三模式按钮完整；斜前方机位完整显示蓝色模电箱 V2.0、万用表、芯片托盘、讲义及后排仪器 |
| `shots/course-02-uce.png` | 自动演示已接直流供电：左侧前两步打勾，右上读数卡「正电源 已上电」；HUD 不遮挡工位 |
| `shots/chip-01-inspect.png` | 芯片抬起特写：可见 `µA741CN` 丝印与引脚，右侧芯片提示条显示「查看丝印缺口 / IC 夹夹持 / 对准 DIP-8 芯座 / 入座并压紧」 |
| `shots/chip-07-reversed.png` | 反插故障反馈：右上红色告警「µA741 方向插反，电源脚颠倒，输出饱和异常」，芯片提示条红字「反插：缺口与芯座标记方向不一致…」并提供「旋转 180° 重对齐 / 拔出芯片」恢复按钮 |

## 5. 五课功能与资产完成度

- **五课 SOP**：01/02/05/08/09 标准操作步骤、引导谓词（挂 `ctx.lab` 只读快照）、报告字段映射与判分（02 四档增益 10.25/13.93/8.31/6.84、09 静态六格 VBE/不顶轨门、08 方向门/调零门、05 分档 CMRR）均已落地并通过 sim 69 / ui 49 回归。
- **三模式**：顶栏 `引导 / 自由 / 自动演示` 按钮可用；自动演示 5 步依次执行并在 02 中真正接通电源，驱动读数与引导进度联动。
- **芯片 12 状态**：查看/夹持/对位/入座/压紧/反插/插偏/未压紧/拔出/换片/取消/空座 + 故障反馈与恢复 + 持久化全部通过云端真实点击断言（15/15）。
- **Lane 6 D/E 资产**：D 批 14 件重出 13 件 + trainer 保留 meshopt 基线；E 批 resistor/capacitor/diode/transistor 四组散件 GLB 已接入 `props.json` `discrete` 分区与 `mountDiscrete()`（默认隐藏，`showDiscrete/hideDiscrete`）；`validate_props_wave5.mjs` 18/18 PASS，props 校验 missing=0/extra=0。
- **性能与画质**：`lab.glb` 19,889,424 B（较 Wave4 32.92MB **−39.6%**，保留 bevel 烘焙与共享 mesh 实例化，未降画质）；云端软件渲染就绪 141s→67s，`failedAssets=[]`；E2E 通过渲染暂停 + 单帧重绘 + 30s GLB 超时稳定完成。

## 6. 已知限制与后续跟踪（不阻断本次交付）

- **B2 实物标定项**：05 实物 RB1/RB2 静态目标值、08 复位开关 K1/K2 ↔ 反馈电容 C1/C2 映射、09 反馈支路实物节点——源码无依据，按口径不编造，已在 `docs/deepseek/FINAL_ACCEPTANCE.md §⑤` 与 `qa/ISSUES.md` 记录；当前使用模型参考值/方向门判分，公开披露。
- **T5-APP-11**：切课保留芯片入座状态（持久化行为），待产品确认是否改为切课清空。
- **08 积分 RC 未标定**：积分/微分采用方向门 >0.0005 Vpp 判分，不按绝对幅值判分；09 极限环 648 Hz 仅披露不进判分，对外频率按 Wien 标称 994.7 Hz。
- **散件插入消费链路**：E 散件模型已入 props/场景加载（按需显示），真正课程内“插入锚点”交互留待后续迭代。
- **1080p 成片**：`render_fp_main.png` 板书主题替换为后续可选美术优化项，不影响交互式模拟器使用。

## 7. 资源与纪律

- 本地 Windows 仅做源码/文档编辑与补丁同步；未在本地跑 Playwright/全量构建。
- 所有构建、单测、props 校验与 E2E 均在云主机 vm 单并发执行；本轮未启动 Blender，无资源告警。
- 分支仅 `deepseek/lab-rewrite`；`main` 基线 `9936f92` 未触碰；未输出任何内部 ID/密钥。
- 未提交的 `docs/deepseek/team/resource-log.csv`（看门狗日志）与 `art/lab/`（大图归档，避免重复入库）为既有有意保留项。

## 8. 最终结论

完成标准 8 项逐条满足：① `npm run build` exit 0；② sim 69/69、ui 49/49、validate-props missing=0/extra=0；③ 云端 preview E2E `ok=true`：smoke 5/5、chipFlow 15/15、uce pass（VCE 6.282 / VBE 0.661）、pageErrors/requestFailed/badResponses=0；④ 关键截图人工复核通过（1600×1000 与 1366×768 均无遮挡）；⑤ 五课引导/自由/自动演示与报告判分、芯片 12 状态/故障/恢复全链路通过；⑥ Lane 6 D/E 资产接入且 props 校验通过，GLB 19.89MB 包体与云端首帧就绪有实测记录且未降画质；⑦ 最终源码与文档提交推送到 `deepseek/lab-rewrite`，`main` 未动；⑧ 本报告与交付入口（`DELIVERY.md` + `tools/preview-lab-next.ps1/.sh`）就绪。

**签字（MainAgent）**：通过，日期 2026-12-22。持续任务按约定停止。