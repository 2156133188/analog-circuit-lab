# RSI 追加日志（LOG）

> 追加式：每轮在末尾新增条目，不回改历史。时间为本地 UTC+8。

## 2026-12-21 · Round 1（Wave 1 收口）

**执行人**：Lane 7 qa（`s_000oiw2GUnJ`）

### 做了什么
1. 通读 `TEAM.md`、`CONTRACT.md`、`docs/项目交接.md`，锁定验收口径（TEAM.md §6）与产品定位（课前云端预习模拟，非游戏化通关）。
2. 学生视角审计旧版：
   - 入口/选课/模式：`apps/lab3d/index.html`、`game/start.js`、`game/courses.js`。
   - 引导/演示/记录/报告：`game/guide.js`、`guide-course.js`、`guide-lab01.js`、`guide-assist.js`、`analog-course-guide.js`、`original-documents.js`、`report.js`。
   - 仿真与故障：`game/board-sim.js`、`real-case-circuit.js`、`check-analog-v2.mjs`。
   - 芯片交互：`game/chip-holder.js`、`analog-case.js`。
   - 2D 原型：`apps/lab2d/index.html`、`app.js`。
3. 建立 RSI 四件套：`PLAYBOOK.md`（含预习模拟口径与七项检查维度、芯片硬需求）、`STATE.json`、`QUEUE.md`、本日志。
4. 搭建基线脚本 `tools/qa/`（资源完整性 / 旧版零改动 / 新应用探活 / 静态盘点+可选截图 FPS），并预留芯片交互 E2E 规格。

### 真实验证结果
- `npm run check:analog`：通过。输出（摘录）：
  - `01 0.800 Vrms; diode 0.652 V`
  - `02 8.087 V; AC 0.436 Vpp`
  - `05 differential/common 1.2646 0.0001 Vpp`
  - `08: all six op-amp configurations passed`
  - `09 733.2 Hz; with 100k 753.6 Hz`（09 闭环回归基线 ≈733 Hz，与交接文档一致）
  - 附带 Node `MODULE_TYPELESS_PACKAGE_JSON` 警告（L7-013）。
- `git status --porcelain`：旧目录 `apps/lab3d`、`apps/lab2d`、`model-source`、`docs/` 原文件无修改；仅 `docs/deepseek/` 未跟踪（本 lane 与团队文档）。
- 新应用探活：`apps/lab-next/` 本轮尚未落地，构建/启动/真机截图/FPS 无法执行；脚本已预留，落地后直接跑（见 STATE.json 阻塞）。

### 首批问题统计
P0×4（L7-001/002/003/004）、P1×7（L7-005…011）、P2×4（L7-012…015），明细在 `docs/deepseek/qa/ISSUES.md`。

### 遗留 / 阻塞
- 等 `apps/lab-next` 脚手架落地后补：构建探活、无头浏览器五课首屏截图、FPS 采样、芯片交互自动化走查。
- 等 Lane 1 `docs/deepseek/sop/ACCEPTANCE-matrix.md` 落盘后对齐验收矩阵；芯片用例已在 e2e 规格预留。
- 旧版审计以代码核对 + `check:analog` 真实输出为准；旧版 3D 真机截图本轮未取得（环境无 playwright，Edge 无头截图待脚本兜底结果）。

### 下一轮动作
1. 随新应用可运行，执行 E2E 基线并把截图/性能写入 `qa/baseline/`。
2. 对五课引导/自由/记录/报告/复核做真实学生走查，复验 P0/P1。
3. 芯片交互全用例核验：查看丝印、旋转、夹持入座、插反/插偏/未压紧反馈、换芯片、Esc 恢复。

## 2026-12-21 · Round 1 补充（基线脚本真实运行后回填）

**执行人**：Lane 7 qa

### 基线脚本运行结果（真实输出）
- `check-resources.mjs`：旧版五课文档（字段 46/59/54/60/40）、套件（02/05/08/09 组件 12/14/12/19）、几何 354 端口/245 jack 齐全；新应用 manifest 存在，缺 `lab/lab.glb`、`lab/anchors.json`（L7-016）。
- `check-old-untouched.mjs`：通过，旧目录改动 0。
- `probe-lab-next.mjs --build`：**失败**。`tsc --noEmit && vite build` 报 `SceneApp.ts(93,82) TS2554: Expected 3 arguments, but got 4`（L7-018）；preview 探活未执行。
- `perf-baseline.mjs`：旧版 7 项 HTTP 全 200（TTFB 2–6 ms）；Edge 无头可用；cover 截图成功（`lab3d-cover.png`，738 KB，板书为「实验二 单级共射放大电路」模电主题）；`lab3d-lab02.png`、`lab3d-lab09.png` 为加载层（L7-017）；FPS 未采样，记 null。
- `check:analog`：通过，输出见 `baseline/check-analog.log`；09 闭环 733.2 Hz 回归基线一致。

### 本轮新增问题
- L7-016（P1，scene）：场景资产未落地。
- L7-017（P2，app/qa）：截图需等 ready 事件。
- L7-018（P1，app）：构建阻断，ChipController 签名与调用不对齐。

### 环境备注
- 本机无 playwright；用系统 Edge 无头（`--headless=new --user-data-dir=%TEMP%`，swiftshader 软件渲染）截图。
- 新应用 `src/interaction/chip.ts` 已落查看/夹持/对准/入座/反插/偏位/未压紧/压紧/拔出/Esc 骨架；`src/state/save.ts` 已版本化存档，Wave 2 按 e2e 规格复验。

### 二次回填（构建/探活通过后）
- L7-018 已被 app lane 修复：ChipController 构造补 `specs: ChipSpec[] = []`；`npm run build` 通过（25 模块，dist 产出），vite preview 首页 200 · 19–24 ms，进程树已清理无孤儿。
- 探针改进：preview 直连 `node vite.js`（不套 npm），finally 按进程树 taskkill，避免孙进程孤儿占用端口。
- 无头截图：加 swiftshader 兜底后软件渲染成功，封面/选课页留档；02/09 未由 `?lab=` 查询直达课程，待应用暴露调试句柄（L7-017）。
- 旧版回归 `check:analog` 全绿；09 闭环 733.2 Hz 与基线一致。

## 2026-12-21 · Round 2（Wave 2 新应用复验）

**执行人**：Lane 7 qa（`s_000oiw2GUnJ`）

### 做了什么
1. 复验新应用 `apps/lab-next`：sim 测试、ui 测试、`npm run build`、dev 探活（playwright-core + 本机 Edge channel，未下载浏览器）。
2. 逐条收口旧问题单：标注「旧版基线 / 新版复验状态」；按 Lane 2 物理复核结论复验 L7-003/L7-004；核对 lab.glb/anchors 落盘（L7-016）；确认 L7-018 原 TS2554 已修复。
3. 核对六张新场景渲染图（教学墙/概览/过道/第一视角/示波器/窗边）板书与仪器摆放；新发现按连续编号入册 L7-019…026。
4. 走查证据落 `docs/deepseek/qa/walkthrough/`（result.json、probe.json、shots/、各测试与构建日志）。

### 真实验证结果
- **sim 35/35 通过**（`walkthrough/sim-tests.log`）：芯片故障码 seated/reversed/misaligned/loose/missing 均带电气后果；09 报解析标称 **994.7 Hz（并入 100k 1071.3 Hz、并入 0.01µF 703.4 Hz）**；旧 733.2/753.6/819.1/416.4/630.7 作废，仅历史对照。
- **ui 36/36 通过**（`walkthrough/ui-tests.log`）：五课 CourseSpec 与报告/复核组件就绪；09 报告频点统一 800/900/950/1000/1050/1100/1200/1300 Hz。
- **build 未通过**（`walkthrough/lab-next-build.log`）：tsc 2 错误——TS2564 `props` 未初始化；TS2345 chips 缺 `state/rotationDeg`（types 与 sim/types 漂移）。记 L7-019。
- **dev 探活 partial**（`walkthrough/probe.json`）：`?lab=08` 直达成功，封面五课卡片/08 顶栏/引导步骤渲染，lab.glb 200；但：
  - `app.chips` 9s 后仍 undefined（L7-022）；
  - Worker 经典脚本加载 `SyntaxError: Cannot use import statement outside a module`，求解挂起不回退（L7-020）；
  - trainer.glb meshopt 未解码回退占位板、afg.glb Failed to fetch（L7-021）；
  - 提示条阶段不跟随控制器内存态，缺夹持/入座/压紧入口（L7-023）。
- **旧版基线**：`check:analog` 全绿；旧目录零改动（`baseline/check-old-untouched.log`）。

### 渲染图核对结论
- 通过：`render_teaching_wall.png`、`render_overview.png`、`render_aisle_forward.png` 黑板为「单级共射放大电路」模电内容（晶体管符号、Au/IC=β·IB、Q 点、vi/vo 波形；课目表 01–09 模电项目）。
- 问题：`render_fp_main.png` 黑板/投影仍为数电逻辑（F=AB+AC+BC、Y=AB、74LS00、NAND、VCC=+5V，页脚「数字电子技术实验」），记 L7-024。
- 工位摆放：蓝箱模拟电路实验系统 V2.0、示波器/信号源/电源/毫伏表/万用表成排，青绿色台面，反光克制；桌面有零散黑线待整理（观察项，未单独立单）。

### 问题统计（Wave 2 收口）
26 条：P0×2 open（L7-001/002）、P1×13 open（005–011、019–024）、P2×7 open（012–015、017、025、026）、verified×4（003、004、016、018）。

### 阻塞 / 遗留
- L7-019 阻断 dist 产出；L7-022 阻断芯片流程真机复验；L7-020 导致仿真读数挂起。三项待 Lane 3 修复后 qa 重跑。
- 无头为软件渲染，帧率/手感/真实 GLB 丝印清晰度待有头或真机会话补测（L7-017、L7-026）。
- 01/05/08/09 逐课 GLB 板书截图、五课引导/自由/记录/报告/复核全链路走查留待联调后 Round 3。

## 2026-12-22 · Round 3（Wave 3 轻量重启：云端验证包收口）

**执行人**：Lane 7 qa（`s_000oiw2GUnJ`）

### 边界
- 本轮本地不跑 Playwright/Edge/Chrome、E2E、截图、npm/tsc/vite/build/dev/preview、Blender；不碰 main/旧目录；不 git；不派生子代理。
- 重验证在云主机（2 核 4G Linux、Node 22、Python 3.12、Playwright 1.66、chromium）由 MainAgent 打包执行，单并发；未在云端真实跑过的结论一律标「待云端验证」，不编通过。

### 做了什么
1. 写云端验证包 `docs/deepseek/qa/CLOUD_VERIFY.md`：Wave 1/2 已知结果与待验清单；打包纳入/排除清单与 lab.glb 29.9MB 取舍；Linux tar / Windows Compress-Archive·bsdtar 打包命令；逐步云端命令（npm ci、check:analog、sim build+test、build-validate/validate-props、ui 跨平台 runner、build、preview/dev + E2E）；回传目录 `docs/deepseek/qa/cloud-runs/<YYYY-MM-DD>/`；失败判定与结果模板。
2. 新增跨平台测试 runner：
   - `apps/lab-next/tests/ui/run-tests.mjs`：esbuild 打包 tests/ui 三例后 `node --test`，等价原 `run-tests.ps1`，Linux/Windows 可跑。
   - `apps/lab-next/tests/e2e/run-e2e.mjs`：五课 smoke、02 UCE 校验、芯片 CHIP-01…12；轮询 `window.__lab`/`window.__lab.ready` 等就绪，禁止固定长延时；采集 console/pageErrors/requestFailed/badResponses。
   - `apps/lab-next/tests/e2e/chip-flow.e2e.spec.md`：SMOKE-01…05、CHIP-01…12、02 UCE（VCE=Vc−Ve∈[5.5,6.5]、VBE∈[0.55,0.75]）、矩阵 C1–C8 映射、截图回传要求；`README.md` 说明云端运行方式。
3. 收口 ISSUES：新增 L7-027（02 静态工作点口径，修复中 D7）；L7-019/020/021/022/023 标 fixing（D1–D5）；L7-024 标 pending-cloud（D9，旧 fp_main 待 Blender 放行重渲）；L7-017/026 标 pending-cloud（D6，ready 标志/重试后云端复验）。总数 27。

### 本轮未本地复跑（沿用 Wave 2 归档基线）
- sim 35/35（README 口径 45 例，用例数待云端对齐）、ui 36/36、旧版 check:analog 全绿、lab.glb/anchors 就位；build 仍记 archived-fail（tsc 两错，修复中）。
- 以上均为 Wave 2 本地记录，Wave 3 未复跑；云端日志回来前不得判通过。

### 阻塞 / 遗留
- D1 build 阻断、D4 chips 未装配、D2 Worker 挂起：修复中，待云端复验。
- L7-024 旧数电板书待 Lane 5 Blender 放行后重渲；L7-025 极限环≈648Hz 为已知简化模型局限，跟踪。
- sim 用例数 45 vs 35 口径待云端复跑对齐；芯片电气后果联动、丝印/缺口/1 脚圆点可读性待云端/有头会话复核。

### 下一轮动作
1. MainAgent 按 CLOUD_VERIFY.md 打包并执行 V1–V7，回传日志/截图到 cloud-runs/<日期>/。
2. 云端结果回来后：fail 项回写 ISSUES 证据；pending 项注明阻塞依赖；verified 项核对云端日志。

## 2026-12-22 · Round 4（Wave 4 云端实跑收口）

**执行人**：Lane 7 qa（`s_000oiw2GUnJ`）

### 边界
- 本地仍只做轻量源码/文档编辑；未跑 Playwright/浏览器/构建/并行 npm/Blender；不碰 main/旧目录；不 git；不派生子代理。
- 云端实跑：clone `deepseek/lab-rewrite@cacd74c`，云主机 2 核 4G Linux、Node 22、Python 3.12、Playwright 1.66、chromium；日志 `/home/user/cloud-ci/repo/docs/deepseek/qa/cloud-runs/2026-12-22/`。

### 云端真实结果（写回 CLOUD_VERIFY/ISSUES）
- **通过**：`npm ci` 根+lab-next 成功；`check:analog` exit 0 全绿；**sim 49/49 pass**（以 49 为准）；props validate exit 0、missing=0；E2E smoke 五课直达 **5/5** 标题正确，readyMs 3660–4660ms，pageErrors=0、badResponses=0，18 张截图。
- **失败/未验证**：
  1. `npm run build` **exit 2，tsc 15 错误**（L7-019；Lane 2 14 + Lane 3 1）：SceneApp GLTF 类型；kernel DeviceModel.n；network 节点 a/b 与 string|undefined；solve phase/Float64Array。dist 未产出。
  2. ui **40/42**（L7-028，Lane 4）：01 reportValueKey/fieldRefMap 键映射非法（引用 28≠格数 32）；草稿反向映射缺 `fwd_13`。
  3. 芯片 CHIP-01…12 **仅 12 次快照、全部停在 lab.glb 加载**，hint 托盘、按钮仅查看芯片，**未通过**（L7-029）。根因：`__lab.ready` 在 lab.glb 加载完成前置 true；未暴露 `app/hudReadings`，uceCheck readings={} 恒 pending。
  4. `run-e2e.mjs` repoRoot 少一级（L7-030）：仓库内已正式改四级，待云端复验。
  5. 控制台 1 条 404（疑似 favicon，L7-031）；待 index.html 加 `<link rel="icon" href="data:,">`。
  6. validate-props：08 extra-in-sim 24 节点 + 五课 `kits[].components` 缺口提示（L7-032，Lane 2/6）。
- **预期（不计失败）**：`lab.glb ERR_ABORTED` ×2 为切课卸载取消 fetch；runner 已分类，其它 requestFailed 必须失败。

### 本轮改动
1. 修 `run-e2e.mjs`：repoRoot 四级；等 `ready===true` 且 `labLoaded!==false`（超时 90s，轮询 phase，不固定长延时）；CHIP-01…12 真实点击提示条按钮并断言阶段/持久态/旋转角/chipStatus 故障码；反插/插偏经 `chip.setRotationDeg(180/60)` 后置位；压紧后 `chipStatus.ok===true`；拔出/换片/放回/Esc/重进持久态；02 UCE 等 `hudReadings.nodeVoltages` 键后断言 VCE/VBE，缺读数或越界记 fail（不再 pending）；ERR_ABORTED 导航取消归类不计失败；断言失败入 `result.json` failures。`node --check` 通过。
2. `CLOUD_VERIFY.md`：顶部 Wave 4 实跑结果；旧「两错」口径更正为 15 条 tsc 清单；增补 Playwright 1.66 驱动与系统 chromium 准备（`PLAYWRIGHT_CHROMIUM_PATH` 或 `PLAYWRIGHT_BROWSERS_PATH` 软链）；Wave 4 修复后重跑顺序与期望（§4.8）。
3. ISSUES：新增 L7-028…032；L7-019 改 15 错误清单；L7-020/021/022/023/017/026 补云端证据；总数 32。
4. RSI 四件套与 `team/qa.md` 同步 Wave 4 口径。

### 阻塞 / 遗留
- D1 build 15 错、D4 chips 未装配、L7-029 ready 过早/读数未暴露、L7-028 ui 两例：修复中，待云端重跑。
- 芯片电气后果联动、丝印/缺口/1 脚圆点可读性、帧率手感、逐课板书截图，待云端 E2E 或有头会话复核。
- sim 用例口径已由云端对齐为 49；归档基线 35/35、36/36 仅历史对照。

### 下一轮动作
1. Lane 2/3/4/6 按 L7-019/028/029/031/032 修复后，MainAgent 按 CLOUD_VERIFY §4.8 单并发重跑 V1–V7。
2. 云端结果回来后：fail 项回写 ISSUES 证据；pending 项注明阻塞依赖；verified 项核对云端日志。

---

## Round 4b · v0.5 探针契约对齐 + L7-031 状态收口（2026-12-22）

### 背景（Chief 两次补充口径）
- Lane 3 交付 `window.__lab` v0.5（CONTRACT §6.5.6 / app.md）：`hudReadings.nodeVoltages` 镜像 `SimOutput.nodeVoltages`；chip 探针 `{seatId,chipId,phase,state,rotationDeg,held}`；QA 钩子 `app.setRotationDeg(deg)`（180→reversed、45–90→misaligned、0→loose）；`ready` 仅在 lab.glb settled + props 装配 + assembleChips + 首帧后为 true。
- Lane 2 已落地 02 电极键 **`B`、`C`、`E`**（05/09 为 `B1/C1/E1`、`B2/C2/E2`），并修复无示波器/毫伏表接线时提前返回丢键问题（02 只接万用表也带键）；本地实跑 B=2.464、C=8.096、E=1.803（VCE=6.293、VBE=0.661），sim 49/49，validate-props missing=0、08 extra-in-sim=0（仅剩 kits components gap，Lane 6 补）。

### 本轮改动（additive，未回改历史）
1. `run-e2e.mjs`：探针改读 `__lab.chip`、控制器走 `__lab.app`；旋转经 `app.setRotationDeg`；02 UCE 轮询 simOutput/hudReadings 非空（15s），主键 B/C/E，兼容 `KIT.*`/`q_*`；缺键或 `powered===false` 记 fail 并列明缺键与现有键；真实读数入 `result.json` `uceCheck`（verdict pass/fail，不再 pending）。`node --check` 通过。
2. `chip-flow.e2e.spec.md` §3：取值口径改 B/C/E 电极键与别名，写明轮询、缺键 fail、不 pending。
3. ISSUES：L7-031 由 fixing 移到 **fixed-pending-cloud**（favicon 已由 `index.html` 加 `<link rel="icon" href="data:,">` 消除）；L7-027 口径改 C−E/B−E；L7-029 补 v0.5 探针/钩子已交付待复验。计数：P1 fixing 9、P1 fixed-pending-cloud 2，总数仍 32。
4. STATE.json / QUEUE.md / `team/qa.md` 同步上述计数、列表与证据；STATE.json 解析合法、计数一致（fixing 9 / fixed 2 / total 32）。

### 边界
- 本地未跑 Playwright/浏览器/构建/dev/并行 npm/Blender；未碰 main/旧目录；未 git；未派生子代理。L7-030/031 与 v0.5 探针/钩子的通过结论**均待云端重跑验证**，未标已通过。

---

## Round 4c · runner 对齐真实芯片状态机（T4-3b，2026-12-22）

### 复核发现（对照 `chip-hint.ts` PHASE_ACTIONS 与 `chip.ts` 控制器）
1. `setRotationDeg` 在 `ChipController` 上；`__lab.app` 是 `SceneApp`（`this.chips` private）。需 Lane 3 在 SceneApp 补公有转发 `app.setRotationDeg(deg)` 并刷新探针；runner 要求该钩子为函数，**缺失直接 fail**，不再静默回写快照 `rotationDeg`（无效）。
2. 按钮文案/出现阶段以 PHASE_ACTIONS 为准：tray→查看芯片；inspect→IC 夹夹持/取消；clamped→对准芯座/取消；aligning→入座/取消；seated→压紧/拔出芯片/更换芯片/放回托盘；loose→重新压紧/拔出芯片；misaligned→重新对准/拔出芯片；reversed→旋转 180° 重对齐/拔出芯片；empty→从托盘取芯片。拔出后 livePhase=tray，**无「从托盘取芯片」按钮**（仅 empty 态）；「更换芯片」仅 seated 态；loose 态无更换芯片。
3. `clamp()` 在 `ensureClip()` 后设 clamped 即立刻转 aligning 并广播，不停在 clamped；CHIP-03 不再点「对准芯座」，直接轮询断言 aligning 并截图。
4. `clickHintButton` 改严格模式：找不到按钮返回 false 并记失败（写明期望文案 + 当前 hint/按钮列表），不静默继续。

### 本轮改动（additive）
1. `run-e2e.mjs`：探针 `__lab.chip`；`applyRotation(deg)` 经 `app.setRotationDeg` 转发，钩子缺失记 fail，调用后轮询探针 rotationDeg≈deg（±1°）再入座；12 步重排与状态机一致（07/08 插反/偏位后各加一步「拔出芯片」恢复 tray/empty）；严格按钮失败带上下文；`node --check` 通过。
2. `chip-flow.e2e.spec.md`：§2 补状态机按钮表、runner 序列、旋转钩子纪律；§5 拾取口径改探针 + app 转发。
3. ISSUES/STATE/QUEUE/`team/qa.md` 同步：L7-029 注明 SceneApp 转发钩子待 Lane 3 补齐、runner 已对齐真实状态机；未新增问题单，总数仍 32。

### 边界
- 本地未跑浏览器/构建/dev；未碰 main/旧目录；未 git；未派生子代理。runner 的通过结论待云端重跑；SceneApp 转发钩子落地前，反插/偏位用例会在「钩子缺失」处记 fail。

---

## Round 5 · 独立质量审计 + ISSUES 归集 + layout 断言（T5-7 / T5-10，2026-12-22）

### 复核发现（对照最新源码，re-grounding 后落盘）
1. runner/源码一致性：探针读 `__lab.chip`；SceneApp 公有转发 `setRotationDeg(deg)`（SceneApp.ts:313–315）已落地并 `publishProbe`；`chip.snapshot()` 已填 `hasController:true`；lab.glb 加载失败 catch 已记入 `failedAssets`（194 行）。早前候选的「snapshot 缺字段 / glb 失败未记遥测 / anyMeasured 提前返回丢键」经读码核实为已处理或非缺陷，未入 ISSUES。
2. 状态机按钮以 `chip-hint.ts` PHASE_ACTIONS 为准：clamp() 直达 aligning 不停 clamped；「从托盘取芯片」仅 empty 态；「更换芯片」仅 seated；loose 态无更换芯片。runner 严格按钮找不到即 fail，带期望文案 + 当前 hint + 按钮列表。
3. 静态审计：Worker 模块加载失败降级同步 solveCourse，再兜底 Mock 适配器；favicon 已由 index.html `data:,` 消除；`lab.glb ERR_ABORTED` 仅切课导航卸载计 expected，其余 requestFailed 必须失败；runner 已把 pageErrors/requestFailed/badResponses 并入 verdict（L7-036）。

### 本轮改动
1. `run-e2e.mjs`：新增 `layoutCheck(page,label,vw,vh)`，入 result.json 顶层 `layout` 数组；覆盖区域不重叠（相交面积 >4px² fail）、视口内、guide/chip 最小尺寸（h≥120/w≥260）、底色 alpha≥0.85 + backdropFilter blur、WCAG 对比度≥4.5（guide title/why/observe、chip feedback，底色叠加 #0a0f16）、按钮不换行/不溢出/不重叠（h≥32、#shell-hint 不横向溢出）；smoke 五课各一次（1600×1000），另在 1366×768 打开 ?lab=01 跑一次，chipFlow 开始前一次；失败截图 `layout-<label>-<vw>x<vh>.png`；summary 增 `layoutTotal/layoutFailed` 并入 `ok` 闸门。`node --check` 通过。
2. 补强测试：`tests/sim/uce.test.ts`（02 B/C/E VCE∈[5.5,6.5]、VBE∈[0.55,0.75] + 故障态键不丢失）；`tests/ui/report-map.test.ts`（报告字段映射全覆盖/无碰撞/无多余引用），已登记进 `tests/ui/run-tests.mjs` tests 数组。
3. ISSUES 归集：L7-033（P0 fixing，HUD 叠层/可读性）、L7-034（P1 fixing，机位/曝光）、L7-035（P1 fixing，lab.glb 包体/首帧）、T5-SIM-01（P1 fixed-pending-cloud，solve.ts 提前返回）、T5-SOP-01…10（Lane 1 审计，P1/P2 已派 Lane 4/Lane 2）、L7-036（P1 fixed-pending-cloud，runner 采集兜底）、L7-037（P2 open，02 文案标签）。
4. RSI 四件套同步：STATE.json 计数 total 48 / fixing 22 / fixed-pending-cloud 4 / pending-cloud 3 / verified 4，解析合法、计数一致；QUEUE.md 分组入册；`team/qa.md`、`CLOUD_VERIFY.md` 口径对齐；新增 `E2E_RESULT_RUBRIC.md` 判读对照表。

### 边界
- 本地未跑 Playwright/浏览器/构建/dev/并行 npm/Blender；未碰 main/旧目录；未 git；未派生子代理。云端 E2E result.json 待回传；所有未在云端实跑的结论标待云端验证，未写「已通过」。

---

## Round 5b · Lane 3 T5-5/T5-9 + Lane 2 T5-4b 新发现归集（2026-12-22）

### 归集条目（ISSUES 61 条）
1. **fixed-pending-cloud（Lane 3，13 条入册）**：T5-APP-01 clamp 异步双击并发重复挂夹（busy 重入锁）；T5-APP-02 操作中点托盘芯片孤儿化（非 inspect 忽略）；T5-APP-03 eject 后芯片留芯座（复位托盘原位）；T5-APP-04 cancel 未持久化清空/探针陈旧（upsert chipId:null/state:empty）；T5-APP-05 bus/keydown/pointer/wheel/resize 监听未退订、异步 GLB 挂已销毁场景（dispose 退订 + disposed 守卫 + simTimer 清理）；T5-APP-06 入座反馈码双口径一致；T5-APP-07 首帧机位贴低/工位被裁（Box3 setOverview + setViewOffset，合并 L7-034）；T5-APP-08 灯光曝光过曝（exposure/hemi/key/fill，合并 L7-034）；T5-APP-09 manifest 资源探测串行（Promise.all 并行）；连同既有 L7-030/031/T5-SIM-01/L7-036。
2. **open/观察（4 条入册）**：T5-APP-10 shell/uiController bus 订阅无 dispose（P3 观察，当前不重复触发）；T5-APP-11 切课保留 UQ 入座状态（Chief 确认持久化现状，known behavior/待产品确认）；T5-SIM-04 08 积分/微分输出与 SOP 归档不符，根因积分 RC 未按板标定（模型近似非 bug；评分方向门 >0.0005 Vpp；SOP Lane 1/08 note Lane 4 更新；09 648Hz 仅披露不判分）；T5-SIM-05 report-reader.ts:210 类型 transient（待推送前全仓 tsc 0 错确认；本地以云端 build 为准）。
3. **计数**：total 61 / fixing 22 / fixed-pending-cloud 13 / openReview 4 / pending-cloud 3 / verified 4；STATE.json 解析合法、计数一致。

### 边界
- 本地未跑 Playwright/浏览器/构建/dev/并行 npm/Blender；未碰 main/旧目录；未 git；未派生子代理。T5-APP-* 与 T5-SIM-* 的通过结论均待云端 E2E + build 复验，未标已通过。

---

## Round 5c · Lane 4 T5-UI 数值判据归集（ISSUES 71 条，2026-12-22）

### 归集条目（第三批，Lane 4 完成；本地实跑 ui 46/46 pass、全仓 tsc exit 0，待云端 build 复验）
1. **fixed-pending-cloud（7 条入册）**：
   - T5-UI-01（P1）05 CMRR 未分档误判尾电阻档 → 尾电阻 30–40 dB（模型 35.8）、恒流源 75–87 dB（模型 81.4）；Ad/Ac rel 0.15。
   - T5-UI-02（P1）02 gain/Ri/Ro 纯文本无数值判据 → gain rel 0.15（20.45）、Ri 7.48 kΩ / Ro 2.37 kΩ rel 0.20；移除谓词悬空 `in_` 键。
   - T5-UI-03（P2）01 二极管正向纯文本 → band 0.4–0.9 V（黄金 0.652）；VT1 浮置样管局限写入 observe/hint。
   - T5-UI-04（P1，关联 T5-SIM-04）08 积分/微分未回填 0.0091/0.0692 绝对参考（Lane 2 模型实测 1.7407/0.6916，RC 未标定）；积分格退回 text/方向门 >0.0005 Vpp；调零判据 **<0.05 V**（原兜底 0.025 订正，黄金 0.0111 V 仅 note）；微分标选学不进必做表。
   - T5-UI-05（P2）09 反馈支路回填：Ui 0.500/Uo 2.745/Uf 0.499/RF+RP 6 kΩ/AuF 5.49 rel 0.15；F 0.167 绝对误差 <0.001；闭环 Uo 8.660 Vpp rel 0.15；648 Hz 仅披露不进判分。
   - T5-UI-06（P2）数值解析不处理全角/尾随单位/科学计数 → `parseNumeric` 宽松归一 + `scoring.test.ts` 用例 45 回归。
   - T5-UI-07（P1）`report-reader.ts:208-209` 索引签名错误已修（`inputmode` 仅数值格写入），全仓 tsc --noEmit exit 0；**关闭 T5-SIM-05**。
2. **open/观察（5 条入册）**：
   - T5-UI-08（P2，Lane 2）02 RC/RL 四档逐档输出/增益黄金缺模型值，`02.ts:175` rc 行保持 text，待回填。
   - T5-UI-09（P2，Lane 2/4）09 `q-point` 谓词引用 `q_B1/C1/E1/B2/C2/E6` 草稿键，报告模型无对应静态六格（SVG report-2 字段 0–5 存在）；静态值待 B2 实物，不编造。
   - T5-UI-10（P3，Lane 4）08 `nulling_vout` 草稿键不在报告表，谓词走 `state.scope.ch1.dcV` 兜底（<0.05 V），观察。
   - T5-UI-11（P2，Lane 4/7）02–09 模型输入格与 SVG 填写区框位对位需逐课走查（现有测试只校验数量/唯一性/映射齐全），待云端 E2E 截图核对。
   - T5-SOP-04（P2，Lane 3/4）静态/接线 done 谓词需读 sim 状态（`afg.output===false`、`leads.*`、`psu.pos/neg.enabled`、`trainer.switches`、`chip.phase`），当前只读 report/既有 state 并标 TODO；待 Lane 3 在 ctx 暴露字段后 Lane 4 挂接。
3. **计数**：total 71 / fixing 21 / fixed-pending-cloud 20 / openReview 8 / pending-cloud 3 / verified 4；STATE.json 解析合法、各档计数之和=total=71。

### 边界
- 本地未跑 Playwright/浏览器/构建/dev/并行 npm/Blender；未碰 main/旧目录；未 git；未派生子代理。T5-UI-* 的 46/46 与 tsc exit 0 为本地口径，通过结论均待云端 build + E2E 复验；T5-UI-08/09/10/11、T5-SOP-04 待 Lane 2/Lane 3/Lane 4 落地后云端复验。

---

## Round 5d · Wave 6 Lane 6 props：discrete 分区接入 + 回归校验（L6-W6-1，2026-12-22）

**执行人**：Lane 6 props（`s_000oiw2Gfoc`）

### 做了什么
1. **discrete 分区接入**（additive，旧键/锚点/extras 契约不动）：
   - `art/props/tools/build_props_json.mjs`：读 `discrete-manifest.json` + 各 GLB 字节/网格数，确定性生成 `props.json.discrete`（id/type/glb/meshes/bytes/visibleByDefault/placement/parts）。
   - `src/scene/propsStage.ts`：`PropDiscrete` 类型 + `discrete` 字段解析；`src/core/manifest.ts`：透传 `discrete`；`src/scene/SceneApp.ts`：`mountDiscrete()` 逐件 `loadGltf` 挂入 `propsGroup`，默认隐藏；公开 `showDiscrete(id)`/`hideDiscrete(id)`；探针 `__lab.discrete` 回读各件 `{visible}`。
   - 锚点（Blender Z-up 米制，chip.tray 左前方空位，避开 handout/psu/chip.clip）：resistor [5.34,4.34,0.7875]、capacitor [5.46,4.34,0.7875]、diode [5.34,4.42,0.7875]、transistor [5.46,4.42,0.7875]。
2. **回归校验脚本**：`art/props/tools/validate_props_wave5.mjs`（纯 Node，不依赖浏览器/构建/Blender），覆盖 D 14 + E 4 共 18 件：文件存在、GLB JSON/BIN 合法、节点/网格不低于基线、extras 键不丢、扩展合规（仅 trainer 允许 meshopt；散件禁 meshopt/Draco）、无外部 URI 与 WebP；报告 `art/props/WAVE5-PROPS-DIFF.md`。
3. 文档/RSI 回写：`team/props.md` §1.2e/§1.3/§1.4/§2/§3/§4/§6/§7；`qa/ISSUES.md` L7-021 props 侧补充；STATE.json（计数不变，sum=total=72）、QUEUE.md、本日志。

### 真实验证结果（本地口径，待云端 build + E2E 复验）
- `node art/props/tools/validate_props_wave5.mjs`：**PASS 18/18、FAIL 0、WARN 0**。
- `node art/props/tools/build_props_json.mjs` → `validate-props.mjs`：**missing=0 / extra=0**；glb.files 40/40；discrete.ids 4/4。
- sim `build-validate.mjs` → `dist/validate-props.mjs`：套件节点/芯座/芯片 ID 全部对齐，missing=0/extra=0。
- sim 测试 `build.mjs` + `node --test dist/*.js`：**65/65 pass**。
- ui `run-tests.mjs`：**46/46 pass**。
- `tsc --noEmit`（apps/lab-next）：**exit 0**。

### 边界 / 遗留
- 本地未起 Blender、浏览器、Playwright、dev/preview、并行 npm；未 git add/commit/push；未碰 `apps/lab3d`/`lab2d`/`model-source` 旧目录；未派生子代理。
- 散件 anchors 为空：INSERT_POINT/TIP_INSERT_POINT 定位标记未纳入导出，待消费链路对接补充；默认隐藏，不触发现有五课 smoke/chipFlow/UCE 流程。
- 上述 65/65、46/46、tsc exit 0 为本地口径，通过结论待云端 build + E2E 复验。

---

## Round 5d · L7-W6-1 1366×768 布局覆盖审计与补强（ISSUES 72 条，2026-12-22）

### 审计结论（对照 `run-e2e.mjs` layoutCheck、`index.html` 媒体查询、`styles.css`）
1. **覆盖缺口**：原 1366×768 仅打开 `?lab=01` 跑一次 layoutCheck；02/05/08/09 小视口下的栏位、按钮排版、读数卡换行未覆盖。按钮断言只查 nowrap/高度/重叠，无文本宽度遥测；guide 超出后能否滚到底、读数卡行/数值截断未校验。
2. **静态推算（1366×768）**：`@media (max-width:1500px)` 左 310 / 右 290；`@media (max-height:800px)` topbar 48、`--hud-top:56`、hint top=252。横向 timeline 右边 326、右栏左边 1060，中间 734px 不相交；纵向 readouts top 56、5 行约 142px、底 ≈198，hint top 252 不压 readouts；status 居中区 x 338→1048，与左右栏不相交。
3. **按钮宽度风险**：290px 面板内容 266px、2 列网格列宽 129px、按钮内宽 ≈109px，13px nowrap 约容 8 汉字。「旋转 180° 重对齐」（7 汉字 + 180°）静态推算 ≈119px，**可能横向溢出**，以云端 `scrollW>clientW` 断言与截图为准；「从托盘取芯片」≈91px、「更换芯片」「放回托盘」≈52px 推算可容纳。
4. **guide 滚动**：768 高下面板高 ≈696px，内部 `overflow-y:auto`，步骤超出可滚动，runner 校验可达底部。

### 本轮改动（additive，runner 侧；本地 `node --check` exit 0）
1. 1366×768 扩到五课（01/02/05/08/09）各跑一次 `layoutCheck`，只做布局断言、不重拍芯片全流程；1600×1000 主矩阵（smoke 5 + chipFlow-start）不变。
2. 按钮遥测入 `regions.<key>Buttons[]{text,chars,fontSize,whiteSpace,w,h,scrollW,clientW}`；`white-space` 非 nowrap 记 fail；保留横/纵向溢出、高度 ≥32、两两不重叠校验。
3. guide 内容超出时 `overflowY` 必须 auto/scroll，并模拟滚到底（`scrollTop` 达 `scrollHeight−clientHeight`，±1px）；`overflowY=hidden` 而内容溢出即 fail。
4. 读数卡每行及行内标签/数值 span 校验横向溢出（`scrollWidth≤clientWidth+1`），记录行数 `regions.readoutsRows`。
5. 文档同步：`E2E_RESULT_RUBRIC.md` layout 口径（视口矩阵 11 轮、新增 scroll/readouts/button 遥测行、1366 静态推算口径）；ISSUES 新增 L7-038（P1 fixed-pending-cloud）；STATE/QUEUE/qa.md 计数同步为 72。

### 边界
- 本地未跑 Playwright/浏览器/构建/dev/并行 npm/Blender；未碰 main/旧目录；未 git；未派生子代理。runner 补强与静态推算均未在云端实跑，通过结论待云端 E2E 复验；长按钮是否溢出以云端截图与 `scrollW/clientW` 断言为准，若 fail 转 Lane 4 调面板宽度/字号/换行。

---

## Round 6 · L3-W6-1 T5-SOP-04 课程 ctx 只读快照暴露（ISSUES 72 条，2026-12-22）

### 背景
- T5-SOP-04：静态/接线 done 谓词需读 sim 状态（`afg.output`、`leads.*`、`psu.pos/neg.enabled`、`trainer.switches`、`chip.phase`）；此前课程谓词只读 report/既有 state 并标 TODO。Lane 3 负责在课程运行 ctx 暴露稳定只读快照，Lane 4 挂判据。

### 本轮改动（additive，未改动 __lab 探针结构与 ready 时序）
1. **类型与空值**：`src/course/types.ts` 新增 `EndpointRef / PsuSnapshot / AfgSnapshot / LeadSnapshot / TrainerSnapshot / ChipSnapshot / LabSnapshot`；`GuideContext` 增 `lab: LabSnapshot`。`src/course/_helpers.ts` 增空值工厂 `emptyLabSnapshot()`。
2. **装配注入**：`src/shell/uiController.ts` 新增 `buildLabSnapshot()`，`buildCtx()` 重建 `ctx.lab`；快照随 `state:changed` / `sim:updated` / 芯片事件重建，动作后同帧或下一帧可读；只读、不回写持久化状态。`GuideCtxLike` 镜像同步 `lab` 字段。
3. **字段路径**：
   - `ctx.lab.psu.{posOn,negOn,posVoltage,negVoltage}`（来源 `BenchState.psu.pos/neg`）；
   - `ctx.lab.afg.{on,outputOn,freqHz,vpp,offset}`（来源 `afg.output/freqHz/ampVpp/offsetV`）；
   - `ctx.lab.leads.{ch1Tip,ch1Gnd,ch2Tip,ch2Gnd,dmmRed,dmmBlack,all}`（`Lead[]` 角色端点对端；`ch1Gnd/ch2Gnd` 当前 props 未定义独立地端，恒 null 保留键；`all` 兜底穷举）；
   - `ctx.lab.trainer.switches`（浅拷贝 `BenchState.trainer.switches`）；
   - `ctx.lab.chip.{phase,state,seatId,chipId,rotationDeg}`（`livePhase` 优先 → 持久化 `ChipInstanceState` → `tray`）；
   - `ctx.lab.sim` 透传最近一次 `SimOutput`，与 `__lab.simOutput` 同源；已有 sim 读数继续经 `ctx.sim` 透传。
4. **文档同步**：`CONTRACT.md` 升 v0.5.3，新增 §6.5.8（字段路径/类型/来源/更新时机表）+ 变更记录；`app.md` 新增 §8.5 同口径字段表；`ISSUES.md` T5-SOP-04 状态改为「ctx 已暴露，待 Lane 4 挂判据」（未标 verified）。

### 本地验证（命令与结果）
- `node .\node_modules\typescript\bin\tsc --noEmit -p tsconfig.json`（apps/lab-next）：exit 0。
- `node apps/lab-next/tests/ui/run-tests.mjs`：46/46 pass，fail 0。
- `node apps/lab-next/tests/sim/build-validate.mjs`：exit 0。
- `node --check apps/lab-next/tests/e2e/run-e2e.mjs`：exit 0。

### 计数与边界
- 条目数 total 72 不变；T5-SOP-04 仍在 openReview（待 Lane 4 挂判据，云端复验通过后再关闭）。STATE.json 解析合法、各档求和=total。
- 本地未跑 Playwright/浏览器/build/dev/并行 npm/Blender；未 git add/commit/push，未切分支，未 revert 他人改动；Lane 2/Lane 4/Lane 6 主权文件未整文件重写。

---

## Round 5d · Lane 2 L2-W6-1 T5-UI-08/09 sim 真值收口（2026-12-22）

### 归集条目（ISSUES 72 条，计数不变）
1. **T5-UI-08（P2，sim 侧完成待 Lane 4 回填）**：02 RC/RL 四档模型 |Av| 实测固化——`2.4/2.4`=10.25（Ui 21.4 mVpp / Uo 0.2197 Vpp）、`2.4/5.1`=13.93（21.4 / 0.2980）、`1.2/5.1`=8.31（21.6 / 0.1791）、`1.2/2.4`=6.84（21.6 / 0.1477）；`rc_gain` 建议 rel 0.15，`rc_in/rc_out` 仅披露。字段键 `rc_in_<id>`/`rc_out_<id>`/`rc_gain_<id>`。
2. **T5-UI-09（P2，sim 侧完成待 Lane 4 回填）**：09 静态六格模型对地 DC：B1=2.135、C1=7.224、E1=1.481、B2=1.410、C2=4.437、E2=0.750 V；VBEQ1=0.654、VBEQ2=0.659 V。判据门：六格有限 + VBEQ1/VBEQ2 ∈ [0.55,0.75] + 不顶轨；绝对 B/C/E 电压待 B2 实物标定，维持 text/披露，不设 `num` 黄金。反馈六格复核：Ui=0.5000/Uo=2.7454/Uf=0.4990 Vpp、RF+RP=6000 Ω、AuF=5.49、F=0.1667，均与既有回填一致。
3. **固化与复验（本地）**：`reference-values.test.ts` 新增 2 条用例（02 四档 |Av|、09 静态六格门）并补反馈六格 Ui/Uo/Uf/RFP 断言；sim **67/67 pass**，`build-validate` missing=0/extra=0，`tsc --noEmit` exit 0。真值表写入 `team/sim.md` §2.7（含字段名/模型值/判据/容差/备注）。

### 边界
- 仅改 `src/sim/**`、`tests/sim/**`、`team/sim.md`；未动 `src/ui/*`、`src/course/02.ts|09.ts` UI 评分字段；未 git、未派生子代理、未跑浏览器/构建/dev/并行 npm。
- T5-UI-08/09 仍归 openReview：Lane 4 回填判据与格位对齐后，待云端 build + E2E 复验；09 绝对电压待 B2 实物标定。

---

## Round 5e · L7-W6-1 云端首轮暴露 runner API 误用修复（ISSUES 72 条，2026-12-22）

### 云端实跑问题（`6e7dbe3` result.json）
1. `layout / course-01-1366` 抛 `TypeError: context.setViewportSize is not a function`——Playwright `BrowserContext` 无 `setViewportSize`，视口必须走 `page.setViewportSize`。
2. 该异常未被隔离，级联导致后续 smoke 02/05/08/09、uceCheck、chipFlow 全部 `Target page/context/browser has been closed`（summary：smokeTotal 6 / smokeFailed 5 / chipSteps 0 / layoutTotal 1 / uce error / failures 8）。
3. 同机另一个 `/tmp/diag.cjs` + `/opt/browser/chrome` gpu-process 占 178% CPU（2 核机），疑似资源争抢；course-01 `readyMs=167327`，`page.screenshot Timeout 30000ms: waiting for fonts to load`。

### 本轮改动（additive，runner 侧；未改业务代码）
1. **API 修正**：1366 分支两处 `context.setViewportSize` 改为 `page.setViewportSize`；全文件扫描 `context.*` 仅剩合法 `newPage`，视口/导航/求值/截图/点击/键盘均走 `page.*`。
2. **失败隔离**：1366 五课每轮 `try { page.goto('?lab=xx') → waitReady → layoutCheck } catch(只 recordFailure) finally { page.setViewportSize({1600,1000}) }`；单课失败不关闭/污染主上下文，后续 smoke/uce/chipFlow 继续；1366 轮不改全局监听、不提前 close()。
3. **性能守卫**：layoutCheck 不再要求面板 `backdrop-filter: blur`；改为 guide/chip/readouts 面板 `backdropFilter` 必须为 `none`/空，若为 `blur(...)` 记 failure（大面积毛玻璃拖慢 SwiftShader 软件合成）。
4. **截图稳健参数**：`page.screenshot` 设 `timeout:60000`（不用默认 30s）、`animations:'disabled'`、`caret:'hide'`；截图失败入 failures 但不抛断 context。
5. **mock API 静态校验**：新增 `apps/lab-next/tests/e2e/_mock-api-check.mjs`（不依赖真浏览器），静态扫描 `context.*`/`page.*` 调用名，验证 context 调用均在 BrowserContext 白名单、不含 `setViewportSize`，page 桩覆盖齐全；本地输出 PASS。
6. 文档同步：`E2E_RESULT_RUBRIC.md` §3.5（panel none 守卫、截图参数、API 归属、mock 校验口径）、`chip-flow.e2e.spec.md` §3.5/§4（同口径）；ISSUES L7-038 备注补首轮云端暴露与修复；STATE/QUEUE 同步。

### 本地自检（不能起浏览器）
- `node --check apps/lab-next/tests/e2e/run-e2e.mjs`：exit 0。
- `node apps/lab-next/tests/e2e/_mock-api-check.mjs`：PASS（context 调用仅 `newPage`；page 调用 `on/evaluate/screenshot/goto/setViewportSize/keyboard`；无 context.setViewportSize 误用）。
- STATE.json 解析合法、total 72、各档求和=72。

### 边界
- 本地未跑 Playwright/浏览器/构建/dev/并行 npm/Blender；未碰 main/旧目录；未 git；未派生子代理。mock 仅校验 API 名，真浏览器行为待云端 E2E 复跑；「旋转 180° 重对齐」溢出风险仍以云端截图与 `scrollW/clientW` 断言为准。

---

## Round 5f · L4-W6-1A/1B/2 谓词挂载 + 02/09 判据回填 + HUD 去 backdrop-filter（ISSUES 72 条，2026-12-22）

### 本轮改动
1. **T5-SOP-04 静态/接线谓词挂 `ctx.lab` 只读快照**（01/02/05/08/09）：轨使能 `railOn(pos/neg)`、信号源关/开 `afgOff/afgOn`、探头连接 `leads.ch1Tip/ch2Tip/dmmRed`、开关通态 `switchOn(LOOP)`、芯片入座 `chipSeated`/相位 `chip.phase`；字段缺失/未定义按未满足降级 false，不崩溃。覆盖：01 parallel-wire/diode-check、02 dc-power/q-point/ac-wire、05 dual-power/balance-q/diff-mode、08 chip-inspect/clamp/align/seat/dual-power、09 tune-network/q-point/oscillate/feedback-measure。端子 device/terminal 对端绑定与 gen/meter 端点快照留 TODO 待 Lane 6。
2. **T5-UI-08 02 RC/RL 四档回填**：`rc_gain_<id>` 落 `num`（rel 0.15），真值 10.25 / 13.93 / 8.31 / 6.84；`rc_in_<id>`、`rc_out_<id>` 保持 text 仅披露（Ui 不设绝对黄金，Uo 仅披露不判分）；Q 点 VCE/VBE 区间只套默认 Rc=2.4k 档，Rc=1.2k 档 VCE≈8.237 属截止方向不套 Q 点判据。
3. **T5-UI-09 09 静态六格回填**：六格由 text 改为可判分门格——B/E 配对挂 VBE 门（VBE=B−E ∈ [0.55,0.75]），集电极挂不顶轨门（0.05–11.5 V）；不判对地绝对值，B2 节点实物对应待核对、不编造绝对黄金。`guideFields` 显式映射静态六格→report-2 字段 0–5、反馈六格→17–22。反馈六格模型参考值（0.5000/2.7454/0.4990/6000/5.49/0.1667）判分回归已核对。
4. **性能修复（Chief 追加）**：`styles.css` 三处 HUD 面板（`#shell-timeline .lab-ui-root`、`#shell-hint .chip-hint`、reader-overlay）删除 `backdrop-filter`/`-webkit-backdrop-filter`，背景改实色深底 `rgba(10,15,22,0.94)`（reader-overlay `rgba(8,13,18,0.94)`），保留文字对比度；`.lab-btn--primary:hover` 的 filter 保留；未动 `index.html` `.shell-btn`（Lane 3 范围）。云端 headless Chromium 走 SwiftShader 软件合成，大面积 backdrop blur 叠在 WebGL 画布上会拖垮合成/截图。
5. **L4-W6-1B 1366×768 芯片长按钮防溢出**：长标签（去空格 ≥8 字符或含 °）按钮跨满两列网格整行；窄屏（≤1500px）字号 12px、padding 略减；nowrap、min-height≥38px、禁用态保留；1600×1000 外观不变。
6. **测试**：`scoring.test.ts` 新增 02 四档增益（容差边界/错值 fail/空值 fail）、09 六格门（VBE 区间/顶轨 fail/配对缺失 fail）、反馈六格模型值判分回归；组合门不参与相对容差错值统计。`course-spec.test.ts` 框位强校验改为本地只校验 key 唯一/判据齐备/映射齐全，逐格框位对位归云端 E2E（T5-UI-11）。

### 本地自检（未起浏览器/构建）
- `node apps/lab-next/tests/ui/run-tests.mjs`：**49/49 pass**（Wave 5 基线 46，本轮 +3 组评分门用例）。
- `node .\node_modules\typescript\bin\tsc --noEmit -p tsconfig.json`：exit 0；Lane 4 `tests/ui/tsconfig.check.json`：exit 0。
- `node apps/lab-next/tests/sim/build-validate.mjs`：exit 0（props ID 校验 missing=0）。
- `STATE.json` 解析合法、各档求和=total=72；08/09/SOP-04 由 openReview 移入 fixedPendingCloud。

### 边界 / 待云端
- 未 git add/commit/push（Chief 统一提交）；未切分支、未 reset/clean/checkout；未起浏览器/dev/构建/并行 npm。
- 09 六格对地绝对电压待 B2 实物标定；模型侧 `tn_phase_*` 相位八格在 report-1 SVG 无独立填写框，随 T5-UI-11 云端截图走查确认。
- 谓词端子对端 device/terminal 绑定、信号源/通道/开关在 BenchState 的确切键名以 Lane 3 装配快照与 Lane 6 props.json 为准；当前缺字段按未满足。

- 2026-12-22 Wave6 诊断 E2E 修复（f2e63e1）：芯片 pressDown 保留 held 置 phase=seated（eject/swap/cancel 恢复）+ 去 pressDown returnSeat 保特写；SceneApp chipEvents 触发 scheduleSolve（排除 chip:feedback）；renderOnce→rig.snap（147c1ba）+ 斜前方机位（7e85ba5）；顶栏三模式 #btn-mode-guide/free/auto + #shell-demo-label + UiController.setMode/demoPlay + bus ui:mode；run-e2e UCE 走自动演示轮询 powered===true，chipStep 轮询补 statusCode/okTrue；.shell-btn 去 blur 补 nowrap。本地 tsc 0 / ui 49/49 / node --check 0 / mock 0；待云端最终 E2E。

## Round 6 · 最终验收 DONE（2026-12-22 04:32 UTC+8）

- 提交 `56e366e`（PSU 引线接入仿真、02/05/08/09 自动演示上电、08 芯座状态始终回读、1366×768 提示条避让、`auto-power.test.ts`）已推送 `deepseek/lab-rewrite`。
- 云端最终门禁：`check:analog` exit 0；sim 69/69；props missing=0/extra=0；ui 49/49；`npm run build` exit 0。
- 云端最终 E2E（preview，`cloud-runs/2026-12-22/result.json`）：`ok=true`、`failures=0`，smoke 5/5、chipFlow 15/15、layout 11/11、uce pass（VCE 6.282 / VBE 0.661，powered=true）、pageErrors=0 / requestFailed=0 / badResponses=0。
- 人工复核截图：course-01、course-02-uce、chip-01-inspect、chip-07-reversed 均通过。
- 写定稿 `team/FINAL_ACCEPTANCE.md`，回填根 `FINAL_ACCEPTANCE.md`，`TEAM_STATE.md` 标记 STATUS: DONE；删除每小时持续任务。
