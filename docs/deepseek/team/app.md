# Lane 3 · app（应用骨架与 3D 交互）进度

> 仓库：`G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab`，分支 `deepseek/lab-rewrite`（未切分支、未提交）。
> 最近更新：2026-12-22 Wave 3 轻量重启。本轮本地只做源码 / 配置 / 文档编辑与静态核对；按 RESOURCE_POLICY 未跑 npm/tsc/vite/build/dev/preview，未起浏览器 / E2E / 截图，构建与探活交云端 MainAgent。

## 1. 产出文件（绝对路径）

脚手架与配置：
- `apps\lab-next\package.json`
- `apps\lab-next\tsconfig.json`
- `apps\lab-next\vite.config.ts`（v0.4：`worker: { format: 'es' }`，仿真 Worker 由 Vite 自动分包）
- `apps\lab-next\index.html`（`#shell-hint` 挂载点与定位）

源码（Lane 3 主权目录）：
- `apps\lab-next\src\main.ts`
- `apps\lab-next\src\types.ts`（CONTRACT §2 / §6.5 共享类型；`Lead.kind`、`BenchInput.chips`、ChipPhase 规范词表与别名）
- `apps\lab-next\src\env.d.ts`
- `apps\lab-next\src\core\bus.ts`（事件总线；新增 `chip:phase` 实时广播）
- `apps\lab-next\src\core\logger.ts`
- `apps\lab-next\src\core\manifest.ts`
- `apps\lab-next\src\core\build-manifest.mjs`
- `apps\lab-next\src\core\simClient.ts`（Lane 2 真仿真对接；`toSimChips` 完整字段透传；异常回退 Mock 适配器）
- `apps\lab-next\src\state\bench.ts`
- `apps\lab-next\src\state\save.ts`（`getChipStates()` 等芯片状态读写）
- `apps\lab-next\src\shell\shell.ts`（应用壳 + 挂载点 `cover/hud/timeline/hint/doc`）
- `apps\lab-next\src\shell\uiController.ts`（新增：Lane 4 课程 / UI 装配、引导时间线、chip-hint、讲义/报告阅读器、提交复核、autoDemo）
- `apps\lab-next\src\scene\SceneApp.ts`（3D 主控；独立器材装配、`lab:ready` 事件、芯片状态回写、Meshopt 解码）
- `apps\lab-next\src\scene\propsStage.ts`（新增：`props.json` 解析、端口/仪器/套件/芯片/座号/工具/托盘索引、`propsUrl`）
- `apps\lab-next\src\scene\anchors.ts`（Blender Z-up 米制 → Three Y-up 换算；`coordinateSystem`/`threeConversion` 预留）
- `apps\lab-next\src\scene\cameraRig.ts`
- `apps\lab-next\src\scene\placeholderLab.ts`
- `apps\lab-next\src\interaction\picking.ts`
- `apps\lab-next\src\interaction\leads.ts`（引线 GLB 装配 + TubeGeometry 兜底；`refresh()` 公开）
- `apps\lab-next\src\interaction\controls.ts`
- `apps\lab-next\src\interaction\chip.ts`（§6.5 全流程；`chip:phase` 阶段广播；真实芯片 / 芯片夹 GLB 挂载）

资源与文档：
- `apps\lab-next\public\assets\manifest.json`（汇总器生成）
- `docs\deepseek\team\CONTRACT.md`（v0.4，见 §5）
- 截图目录：`docs\deepseek\team\shots\`（Wave 3 未在本地出图，云端补拍）

## 2. 本轮改动（对应 QA 问题单 / 任务）

### D1 / L7-019 构建阻断与芯片类型收口
- `SceneApp` 的 `props` 字段以 `EMPTY_PROPS` 显式初始化，满足 strictPropertyInitialization（消除 TS2564）。
- `simClient.toSimChips()` 输出完整 `ChipInstanceState` 字段：`chipId / phase / seatId / state / rotationDeg / yawDeg / inspectZoom / pitchDeg / rollDeg / lastFeedback`，与 Lane 2 `sim/types.ts` 对齐；`buildInput` 把全量芯片状态传入 `BenchInput.chips`（修 TS2345）。
- 阶段归一保留兼容别名：`inspecting → inspect`、`inserting → aligning`；对外广播只发规范词表。

### D2 / L7-020 仿真 Worker 分包
- `vite.config.ts` 增 `worker: { format: 'es' }`，与 Lane 2 `client.ts` 的 `{ type: 'module' }` Worker 对齐，仿真 Worker 由 Vite 自动分包。
- `simClient` 改为静态引用 Lane 2 `createSimClient()`；构造失败 / Worker 不可用时由 Lane 2 客户端回退同步求解，本层再兜底 Mock 适配器。
- 备注：`client.ts` 已具备 onerror / onmessageerror / 超时（默认 1500ms）回退同步求解，属 Lane 2 主权文件，本轮未改。
- **待云端验证**：若 `tsc --noEmit` 仍报 `src/sim/**` 内严格类型错误（kernel 器件模型缺 `n`、network 元件节点、solve 数组类型等），属 Lane 2 待修项；Lane 3 侧类型收口已完成。

### D3 / L7-021 加载器：Meshopt 解码 + 超时重试 + 单器材降级
- 统一 `GLTFLoader` 注册 `MeshoptDecoder`（SceneApp / chip / leads 三处）。
- `SceneApp.loadGltf()`：单件超时（默认 9s）后重试 1 次；仍失败记入 `failedAssets` 列表并返回 `null`，调用方降级占位体，不抛错阻塞后续。
- `trainer.glb`、各仪器 GLB、套件 GLB 均走该加载器；`lab.glb`（29.9 MiB / 9718 objects）走同一 loader 但不设短超时，避免大模型被误判超时。

### D4 / L7-022 器材独立装配 + `lab:ready` 就绪标志
- `loadProps()` 用 `Promise.allSettled` 并行 `mountTrainer()` / `mountInstruments()` / `mountLeads()`；任一器材失败都必然执行 `assembleChips()` 并挂好 `app.chips`。
- 仪器内部再按 `allSettled` 逐件降级，单台失败不影响其余仪器。
- 装配完成时：`window.__lab` 写 `ready: true`、`chips: boolean`、`failed: string[]`，并派发 DOM 事件 `lab:ready`（载荷 `{ chips, failed }`）；QA 可零延时等待该事件再断言。
- `?lab=08` 直达后，场景 / 器材 / 芯片装配完成即置就绪标志。

### D5 / L7-023 芯片交互入口与阶段广播
- `chip.ts` 每个阶段切换经 `bus.emit('chip:phase', { seatId, phase, chipId, state?, rotationDeg? })` 实时广播：`inspect / clamped / aligning / seated / tray` 及异常态 `loose / misaligned / reversed`。
- `uiController` 订阅 `chip:phase`，内存阶段优先于持久化回读；chip-hint 动作补齐：查看（inspect）、夹持（clamp）、对准（align，含旋转 / 缺口方向反馈）、入座（seat）、压紧（press）、拔出（extract/eject）、换片（swap）、放回托盘（return）、Esc 取消（cancel）。
- 异常态反馈文案与恢复操作由 Lane 4 `chip-hint` 渲染；仿真 `chipStatus` 异常码经 `applyChipStatus()` 转 `chip:feedback` 上屏。

### D9 / P0 芯片命令事件自触发递归修复（emitOwn 守卫）
- **问题**：`bus.emit` 同步遍历订阅者；`ChipController` 既订阅 `chip:inspect/clamp/align/seat/press/eject/return/swap/cancel`，内部阶段切换又对外 emit 同名事件，未加守卫时内部 emit 立刻回环触发自身处理器——`inspect` 瞬间被 `closeInspect` 关闭、`clamp` async 无限递归、`seat/eject/return/cancel` 同步自递归到栈溢出（被 bus try/catch 吞成海量 console.error）。
- **修法**：控制器新增 `emittingOwn` 重入守卫与 `emitOwn()` 方法（置位 → `bus.emit` → `finally` 复位）；`bindBus` 每个处理器开头 `if (this.emittingOwn) return;`。控制器内部上述 9 个命令事件一律改走 `this.emitOwn(...)`；`chip:phase / chip:feedback / chip:inspect-close` 无订阅回环，保持直连 `bus.emit`。命令事件契约与载荷不变，Lane 4 chip-hint 按钮仍经 bus 发命令。
- **uiController 补漏**：`handleChipAction()` 原缺 `cancel` 分支（default 丢弃，提示条「取消」按钮无效），已补 `chip:cancel`（`fromPhase` 取当前内存/持久化阶段）。
- **ID 一致性核对**：chip 键 `uA741`（props.json `chips.uA741`、chip.ts 占位规格、uiController 字面量三处一致）；芯座 `UQ`（chip.ts `SOCKET_SEAT`、uiController `CHIP_SEAT` 一致）。

### D10 / T4-2 ready 语义、`__lab` 探针与芯片 QA 钩子
- **TS2694 修复**：`SceneApp.loadGltf` 返回类型 `THREE.GLTF`（three 模块无此命名空间）改为从 `'three/examples/jsm/loaders/GLTFLoader.js'` 导入的 `type GLTF`；全 app 静态通读已无其它 `THREE.GLTF` / 错误命名空间引用。
- **ready 语义收紧**：`__lab.ready` 仅在「lab.glb 已 settled（成功加载或降级占位）+ props/仪器/引线 `allSettled` 完成 + `assembleChips()` 已执行 + 首帧渲染」全部满足后置 `true`；加载期间 `__lab.phase='loading'`、`ready=false`；就绪后壳层清除「正在加载…」状态文案。
- **`__lab` 探针扩展**：`ready / courseId / labLoaded / phase / app / chips / failedAssets / hudReadings / simOutput / chip`；`hudReadings` 与 `simOutput` 和 `renderReadings(output)` 同源，每次 `solve()` 成功后刷新；`chip` 快照随芯片 `*` 事件刷新（见 CONTRACT §6.5.6）。
- **芯片 QA 钩子（仅测试用）**：`__lab.app.setRotationDeg(deg)`（`SceneApp` 公有方法）转交 `ChipController`，仅 `inspect` / `aligning` 阶段生效，同步 `held.group.rotation.y` 与 `rotationDeg` 并经 `chip:align` / `chip:phase` 广播；调用后立即 `publishProbe()` 使 `__lab.chip.rotationDeg` 立刻反映新值。`ChipController.snapshot()` 返回 `{ seatId, chipId, phase, state, rotationDeg, held, hasController: true }`，runner 据 `hasController` 判断钩子可用。E2E 不必依赖像素级拖拽即可判定：反插 180°→`reversed`、偏 45°~90°→`misaligned`、0°→`loose`。
- **夹持容错**：chip-clip.glb 加载挂起/失败走 6s 超时兜底，夹体缺失继续进入 `aligning`，不卡住流程。
- **favicon 404**：`index.html` 加 `<link rel="icon" href="data:,">`，消除浏览器默认 favicon 请求。
- **02 `nodeVoltages` 键名（当前 sim 实现）**：`ch1Tip / ch1Gnd / ch2Tip / ch2Gnd / meterTip / meterGnd / dmmRed / dmmBlack`（仅已接线的键存在）；当前**不含 B/C/E 电极键**，Vb/Vc/Ve 由万用表红表笔接 B/C/E 时的 `dmmRed` 对地读数给出，`VBE=Vb−Ve`、`UCE=Vc−Ve` 由 UI/测试侧相减；B/C/E 电极节点直读属 Lane 2 待补。
- **`ERR_ABORTED` 说明**：切课时页面卸载取消未完成的 lab.glb fetch，`net::ERR_ABORTED` 属预期（导航导致，不计失败）；Lane 7 runner 按「导航导致的 ERR_ABORTED 不计失败」处理。

### D8 待办收尾
- **引线 GLB**：`leads.ts` 按 `Lead.kind`（缺省由 `color` 映射）加载 `leads/*.glb`，GLB 缺失 / 失败回退 `TubeGeometry`；索引见 CONTRACT §6.5.7。当前 GLB 按两端点距离缩放、轴向沿 a→b 摆放，精细挂点 / 夹子姿态待 Lane 6 锚点对齐后细化。
- **02 / 05 / 09 芯座位号**：已核对 `props.json`——`seats` 仅有 DIP 插座 UA/UB/UC/UD/UH/UG/UI/UJ/UK/UM/UO/UP/UQ；`chips` 仅 `uA741`（座 `UQ`）；02/05/09 套件 `chip: null`，**无 V1/V2 等晶体管座号键**。未编造 ID；待 Lane 1 SOP / Lane 6 补齐晶体管座号后对齐 `chipStates` 寻址。
- **报告草稿键**：当前 `onSave` 按阅读器草稿键原样写回 `reportValues`。待 Lane 4 提供 `reportValueKey(courseId, cell)`（与 `scoreSubmission` 的 `cell.key` 对齐），Lane 3 按该键存 / 读草稿；在此之前评分键匹配存在缺口。
- **02 静态工作点**：本轮不改仿真数值；待 Lane 4 改完 02 课程后，确认 `state` / sim 的 VCE 数据可供 UI 判定。

## 3. 怎么验证（云端执行；本地未跑，结果待回填）

环境基线：Windows PowerShell 7.6.4，Node v22.23.2，npm 10.9.8，registry npmmirror。

```powershell
cd apps\lab-next
npm ci
npm run build      # tsc --noEmit && vite build，期望零错误；仿真 Worker 自动分包出独立 chunk
```

期望结果：
- `tsc --noEmit` 对 Lane 3 主权目录零错误；`vite build` 成功，`dist/index.html` + 主 JS + Worker chunk 产物齐全。
- 开发探活（`npm run dev`，端口 5193）：`/`、`/src/course/index.ts`、`/src/ui/index.ts`、`/src/sim/index.ts`、`/assets/props/props.json`、`/assets/lab/anchors.json`、`/assets/lab/lab.glb`、trainer / uA741 / chip-clip / kit / scope / lead GLB、`/assets/docs/<id>/index.json` 均 200；按 Content-Type 排除 SPA 兜底误判。
- 测试：`tests/ui`、`tests/sim`（Node 直跑）；E2E 覆盖封面卡片、实验台真实模型、芯片查看 / 夹持 / 入座 / 异常反馈 / 拔出换片 / Esc 恢复。
- CHIP-01…12 专项：查看不被自动关闭；夹持 → 对准 → 入座 → 压紧 → 拔出 → 换片 全流程无 `[bus] handler ... failed` 刷屏 / console.error 递归日志；Esc 取消回到 tray 或 seated 稳定态；提示条「取消」按钮有效。
- `__lab` 探针核对：`ready / courseId / labLoaded / phase / app / chips / failedAssets / hudReadings / simOutput / chip` 齐全；`ready` 在 lab.glb 加载完成前不为 `true`；`hudReadings` 随每次 solve 更新；`chip.held / phase / rotationDeg` 与控制器实时一致。
- QA 钩子确定性判定：`__lab.app.setRotationDeg(180)` → 入座判定 `reversed`；`45~90` → `misaligned`；`0` → `loose`；非 inspect/aligning 阶段调用不生效；`__lab.chip.hasController === true` 且调用后 `rotationDeg` 立即更新。
- 控制台资源错误：除导航导致的 `ERR_ABORTED` 外无资源 404；favicon 请求已由空图标消除。
- 截图落 `docs\deepseek\team\shots\`：`cover.png`（真课程卡片）、`lab-bench.png`（真实 lab.glb + 仪器 + 套件）、`chip-inspect.png`、`chip-clamp.png`。

> 上一轮（Wave 2）本地最后一次成功 build：44 modules / 737.31 kB / gzip 201.87 kB，退出码 0；本轮改动后的 build 结果以云端执行为准，未编造。

## 4. 当前可打开 / 可操作的功能清单（按代码装配，待云端复测）

- 封面：Lane 4 真课程卡片（01/02/05/08/09）渲染、进入实验、顶栏返回封面。
- 入座第一人称视角；`lab.glb` + anchors 机位落位；点击仪器 / 工位镜头聚焦；查看 / 夹持 / 对准期间焦点不丢。
- 终端点击起线、拖拽预览、再次点击落线；导线按课程持久化；优先真实引线 GLB，失败回退 TubeGeometry。
- 信号源 / 电源 / 示波器控件可操作，状态回写存档。
- 芯片：托盘点击抬起查看（旋转 / 缩放看丝印 / 缺口 / 1 脚）→ 芯片夹夹持 → 对准芯座（旋转对准）→ 放下 → 压紧；反插 / 偏斜 / 未压紧反馈并可恢复；拔出 / 换片 / 放回托盘；Esc 取消；刷新后入座状态保留。
- 引导时间线按 `guide[].done` 只读判定驱动高亮 / 推进；讲义 / 报告阅读器、提交复核挂入壳层；autoDemo 单步 / 自动播放 / 停止。
- 仿真读数（万用表 / 毫伏表 / 正负电源 / 起振 / 振荡频率）回写 HUD；仿真异常码转芯片反馈上屏。

## 5. 契约变更通知（CONTRACT v0.5，受影响 lane 请同步）

- **§6.5 合并**：旧 v0.2 重复块已并入 v0.3，只保留一节；旧词表 `inspecting` / `inserting` 仅作兼容别名。
- **别名约定**：`inspecting ≡ inspect`、`inserting ≡ aligning`；Lane 2 仿真侧须接受两组别名并归一到规范词表 `tray | inspect | clamped | aligning | seated | misaligned | reversed | loose`。
- **仿真细化**：`BenchInput.chips?: ChipInstanceState[]`（缺省视为全部 seated）；`SimOutput.chipStatus?: Record<seatId, { phase, ok, code }>`、`oscFreqHz?: number | null`。
- **故障码枚举**：`chip_reversed / chip_misaligned / chip_loose / chip_missing / ground_not_common / short_circuit / power_wiring / circuit_nonconvergent / transient_failed / wiring_fault`。
- **读数单位**：V / A / Ω / Hz / s；示波器时间轴 μs，周期 μs；Vpp 为主，有效值另给 `vrms`。
- **就绪事件与 `__lab` 探针（v0.5）**：`lab:ready` 事件 + `__lab.ready/chips/failed`；探针扩展 `courseId/labLoaded/phase/app/chips/failedAssets/hudReadings/simOutput/chip`，ready 语义见 §6.5.6；`?lab=<courseId>` 课程直达。
- **芯片 QA 钩子**：`__lab.app` 对应 `ChipController.setRotationDeg(deg)`（仅测试用），确定性判定 reversed/misaligned/loose。
- **引线索引**：§6.5.7 登记 banana/clip/probe-ch1/ch2/probe-dmm 红黑 GLB 键与兜底规则。
- 变更记录已追加 v0.5（2026-12-22）。

## 6. 已知问题 / 未完成项（不编造运行结果）

1. **sim 静态分包待 Lane 2 清洁**：静态引用会让 tsc 跟随 `src/sim/**`；若 Lane 2 内部严格错误未清，云端 build 报错属 Lane 2 待修，Lane 3 对接层已按契约收口。
1a. **02 `nodeVoltages` 无 B/C/E 电极键**：当前 sim 只回 ch1Tip/ch1Gnd/ch2Tip/ch2Gnd/meterTip/meterGnd/dmmRed/dmmBlack；B/C/E 电极节点直读待 Lane 2 补齐，在此之前 Vb/Vc/Ve 由 dmmRed 对地读数相减。
2. **晶体管座号未对齐**：02/05/09 晶体管在 `props.json` 无对应 seatId（V1/V2 等），芯片寻址与入座反馈待 Lane 1/Lane 6 补齐后接线。
3. **报告草稿键映射缺口**：`reportValueKey` 待 Lane 4 提供；当前草稿键原样存读，评分匹配可能错位。
4. **引线 GLB 姿态为近似摆放**：挂点 / 夹子 / 引线走向未按锚点精调，TubeGeometry 兜底保留。
5. **实验室大模型加载性能**：`lab.glb` 29.9 MiB / 9718 objects；当前不设短超时、不砍画质；云端需实测首屏就绪时间与 SwiftShader / 真机渲染差异。
6. **截图未在本轮产出**：封面 / 实验台 / 芯片查看 / 夹持四张图待云端补拍落 `shots/`。
7. 未执行任何 git add/commit/push，未切分支，未改旧目录（`apps/lab3d`、`apps/lab2d`、`model-source`、`docs` 原文件）。

## 7. 下一步

1. 云端跑 `npm ci && npm run build`，回填真实模块数 / 产物体积 / gzip；确认 Worker chunk 独立分包。
2. 探活 + 无头截图四张；核对真实模型落位与芯片查看 / 夹持画面。
3. 跟 Lane 2 对齐 sim 严格类型清洁；跟 Lane 4 对齐 `reportValueKey` 与草稿键。
4. 晶体管座号随 Lane 1 SOP / Lane 6 props.json 补齐后接入 `chipStates` 寻址。

## 8. Wave 5（T5-5 芯片边界 / 探针健壮性；T5-9 HUD 布局与机位）

### 8.1 芯片状态 × 动作真值表（对照 `src/ui/chip-hint.ts` PHASE_ACTIONS 与 12 步 E2E）

| 当前态 | 允许动作（按钮） | 总线命令 | 去向 / 结果 |
|---|---|---|---|
| tray | 查看芯片 | `chip:inspect` | → inspect |
| inspect | IC 夹夹持 / 取消 | `chip:clamp` / `chip:cancel` | clamp → clamped（瞬时）→ aligning；cancel 收起回 tray |
| clamped | 对准芯座 / 取消 | `chip:align` / `chip:cancel` | align → aligning；cancel 回 tray（clamped 为 clamp 内瞬时态，不暴露空档） |
| aligning | 入座 / 取消 | `chip:seat` / `chip:cancel` | seat → loose / misaligned / reversed；cancel 回 tray 并清空芯座 |
| seated | 压紧 / 拔出芯片 / 更换芯片 / 放回托盘 | `chip:press` / `chip:eject` / `chip:swap` / `chip:return` | press 仅 loose→seated；eject/return → tray；swap → tray 后待换片 |
| loose | 重新压紧 / 拔出芯片 | `chip:press` / `chip:eject` | press → seated；eject → tray |
| misaligned | 重新对准 / 拔出芯片 | `chip:align` / `chip:eject` | align 重设 `rotationDeg`，再次入座重判；eject → tray |
| reversed | 旋转 180° 重对齐 / 拔出芯片 | `chip:align` / `chip:eject` | 同上；eject → tray |
| returning | 放回托盘 | `chip:return` | → tray |
| empty | 从托盘取芯片 | `chip:inspect` | → inspect |

- **Esc** ≡ `chip:cancel`；仅 `held` 非空时生效：inspect 收起，clamped/aligning/异常态回 tray 并持久化清空芯座。
- **`setRotationDeg(deg)`** 仅 inspect/aligning 生效；入座判定：`|deg−180|≤25` → reversed，其余偏离 0° 超过 25° → misaligned，0°±25° → loose；调用后经 `publishProbe()` 刷新 `rotationDeg` 与 `hasController:true`。反馈码与 Lane 2 双口径：`chip_reversed / chip_misaligned / chip_loose`。
- **守卫覆盖**：`bindBus` 九个命令处理器开头 `if (this.emittingOwn) return;`；内部命令事件走 `emitOwn()`，`chip:phase / chip:feedback / chip:inspect-close` 直连 `bus.emit`，无回环。

### 8.2 本轮边界加固（已落盘）

- **并发/连点**：`clamp()` 为异步流程，新增 `busy` 重入锁（try/finally），连点重复触发直接忽略，避免重复挂夹、重复阶段切换；`onChip` 在操作中（非 inspect）再点托盘芯片忽略，防止旧芯片模型孤儿化。
- **拔出/取消复位**：`eject()` 把芯片组复位到托盘原位（位置/姿态/缩放）；`cancel()` 持久化清空芯座（`chipId:null, state:'empty'`）并复位模型，避免探针读到陈旧状态。
- **监听泄漏 / 异步残留**：`ChipController` / `SceneApp` / `LeadManager` / `ControlsController` dispose 统一退订 bus、keydown、pointerdown/move/up、wheel、resize；异步 GLB（芯片/夹体/套件/场景/引线）就绪后检查 `disposed`，不再往已销毁场景挂模型；`simTimer` 在 dispose 清理，避免销毁后重复求解。
- **反馈码对齐**：入座异常态经 `FAULT_CODE_BY_STATE` 映射到 Lane 2 规范故障码，与 `applyChipStatus` 回读口径一致。
- **探针两阶段形状**：ready false/true 均合法——`chip:null`、`chips:null`、`failedAssets:[]`、`hudReadings` 初值、`simOutput:null`；可选器材 404 记入 `failedAssets` 后仍置 ready；核心 `lab.glb` 失败也记入 `failedAssets` 并保留占位场景，不静默崩溃。
- **console / rejection 走查**：`main.ts`、`solve()`、`simClient` 初始化、uiController 挂载/课程/引导判定、bus 处理器均有 try/catch；`leads` GLB 加载 `.catch(() => null)` 兜底；未发现未捕获 Promise rejection 路径。

### 8.3 T5-9 HUD 布局与相机首帧（已落盘）

- **HUD 变量**（`index.html :root`）：`--hud-left-w: clamp(300px,23vw,380px)`、`--hud-right-w: clamp(280px,21vw,340px)`、`--hud-top: 64px`；`@media (max-width:1500px)` 收紧为 310/290，`@media (max-height:800px)` 顶栏 48px、hint top 196px。
- **挂载点**：`#shell-timeline` 左栏（挂载层 `pointer-events:none`，滚动交 Lane 4 `.lab-ui-root`，自身不滚、不挡 canvas）；`#shell-hint` 右上读数卡之下，右栏同宽；`#shell-status` 居中于两栏之间、空内容隐藏；顶栏渐变加深、课程名加粗带文字阴影，浅场景下可读。
- **读数卡**：`hudReadings` 挂 `id=hud-readouts`、`data-hud-region=readouts`，宽度走 `--hud-right-w`、删掉 `min-width:200px`，与 chip 卡对齐。
- **相机首帧（锚点实算，不用房间包围盒）**：锚点换算 `posThree=[x,z,-y]`；`trainer.slot` blender `[6.20,4.52,0.7915]` → three `(6.20,0.7915,-4.52)`。学生入座侧 bench.seat blender y=4.90 比 trainer 大，three z 更负，故学生侧是 three **-Z**，相机放 trainer 的 -Z 一侧（符号不可反）。`CameraRig.setOverview(ref)`：
  - 注视点 `target = (ref.x, ref.y + 0.10, ref.z)`（台面/仪器中心偏上，three y≈0.89m，不盯黑板/墙）；
  - 相机位 `pos = target + (0, +0.85, -1.35)`：y≈1.74m、俯角≈31°、到目标距离≈1.60m，FOV 45；可调范围高度 0.75–0.95、后距 1.25–1.45；
  - 不用 room box 对角线估距（room 包围盒含黑板/墙，会把相机抬到墙上）；加载完成立即 `snap()` 一次就位，不等 lerp；
  - `camera.setViewOffset` 可见区：`x=左宽+16`、`y=顶栏H(56)`、`w=W−左宽−右宽−32`、`h=H−顶栏−40`；`resize` / 进课 / `?lab=08` 后重算。
- **画面质量**：toneMappingExposure 1.0；半球光 0.45、主光 1.0、补光 0.25（压低叠加亮度，避免浅灰墙/白板过曝发白，元件保留层次）；pixelRatio 上限 2、antialias、`powerPreference:'high-performance'` 保持。

### 8.4 本地验证说明

- 本轮（L3-W6-1）本机 `node_modules/typescript` 已就位，`tsc --noEmit -p tsconfig.json` exit 0；UI 测试 46/46、sim build-validate exit 0、e2e `node --check` exit 0。
- 未跑 build/dev/浏览器/npm 并行；未 git add/commit/push，未切分支，未改旧目录与他 lane 主权文件。

### 8.5 课程 ctx 只读快照（T5-SOP-04，L3-W6-1）

引导谓词在原有 `ctx.state / ctx.sim / ctx.report` 之外新增 `ctx.lab`（`LabSnapshot`，`src/course/types.ts`；空值工厂 `emptyLabSnapshot()` 于 `src/course/_helpers.ts`）。快照由 `UiController.buildLabSnapshot()` 在 `state:changed`、`sim:updated`、芯片事件后重建，只读、不回写持久化状态，不影响 `__lab` 探针结构与 ready 时序。

| 字段路径 | 类型 | 来源 | 更新时机 |
|---|---|---|---|
| `ctx.lab.psu.posOn / negOn` | `boolean` | `BenchState.psu.pos/neg.enabled` | 电源使能切换后 |
| `ctx.lab.psu.posVoltage / negVoltage` | `number \| null` | `BenchState.psu.pos/neg.voltage` | 电压调节后 |
| `ctx.lab.afg.on / outputOn` | `boolean` | `BenchState.afg.output`（两键同义） | 信号源输出切换后 |
| `ctx.lab.afg.freqHz / vpp / offset` | `number \| null` | `afg.freqHz / ampVpp / offsetV` | 频率/幅度/偏置调节后 |
| `ctx.lab.leads.ch1Tip / ch2Tip` | `EndpointRef \| null` | `Lead[]` 中 `scope/ch1`、`scope/ch2` 对端 | 导线连/拆后 |
| `ctx.lab.leads.ch1Gnd / ch2Gnd` | `EndpointRef \| null` | 探头地端（当前 props 未定义独立地端，恒 null，保留键） | 导线连/拆后 |
| `ctx.lab.leads.dmmRed / dmmBlack` | `EndpointRef \| null` | `Lead[]` 中 `dmm/red`、`dmm/black` 对端 | 导线连/拆后 |
| `ctx.lab.leads.all` | `{a: EndpointRef, b: EndpointRef}[]` | 当前课全部导线原始端点对（兜底穷举） | 导线连/拆后 |
| `ctx.lab.trainer.switches` | `Record<string, boolean \| string>` | `BenchState.trainer.switches`（浅拷贝） | 实训板开关切换后 |
| `ctx.lab.chip.phase` | `string` | `livePhase` → `ChipInstanceState.phase` → `'tray'` | 芯片事件后 |
| `ctx.lab.chip.state` | `string \| null` | `ChipInstanceState.state`（空座 null） | 芯片事件后 |
| `ctx.lab.chip.seatId` | `string` | 芯座 ID（`UQ`） | 装配固定 |
| `ctx.lab.chip.chipId` | `string \| null` | `ChipInstanceState.chipId`（空座 null） | 芯片事件后 |
| `ctx.lab.chip.rotationDeg` | `number` | `ChipInstanceState.rotationDeg` | 对齐/入座后 |
| `ctx.lab.sim` | `Record<string, unknown> \| null` | 最近一次 `SimOutput`（未仿真 null），与 `__lab.simOutput` 同源 | 每次 solve 后 |

`EndpointRef = { device: string; terminal: string }`。已有 sim 读数（`dmm/meter/powered/negativePowered/fault/oscillating/scope/nodeVoltages/warnings/oscFreqHz/chipStatus`）继续经 `ctx.sim` 与 `ctx.lab.sim` 透传。完整契约见 CONTRACT §6.5.8（v0.5.3）。
