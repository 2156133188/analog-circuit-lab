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
