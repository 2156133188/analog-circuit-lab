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
