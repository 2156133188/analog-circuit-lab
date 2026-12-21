# Lane 7 · QA 验收报告（qa.md）

> 角色：独立验收 / RSI（不代表开发方立场）。更新时间：2026-12-22 Wave 3 收口。
> 验收总口径：**真实大学实验课课前云端预习模拟**——学生能独立照标准流程完成、操作与线下实验室一致；原理/接线/仪器设置/读数判断/故障处理正确；每步可发现、有反馈、可恢复。不是游戏化通关。
> 资源边界：本地 Windows 只写文档/脚本；禁用 Blender、Playwright/Edge/Chrome、E2E、截图、npm/tsc/vite/build/dev/preview；重验证在云主机由 MainAgent 打包执行。未在云端真实跑过的结论一律标「待云端验证」，不编造通过。

## 1. 本轮做了什么

1. **Wave 1（归档）**：学生视角审计旧版 `apps/lab3d`、`apps/lab2d`，出首批分级问题单；建立 RSI 四件套；搭建并真实运行基线脚本；预留芯片 E2E 规格。
2. **Wave 2（归档）**：对新应用 `apps/lab-next` 做独立复验——sim 35/35、ui 36/36、build tsc 阻断、dev 探针 partial；逐条收口旧问题单；核对六张场景渲染图；新发现 L7-019…026。
3. **Wave 3（本轮）**：收口云端验证包与测试工程——
   - 写 `docs/deepseek/qa/CLOUD_VERIFY.md`（打包清单/命令、逐步云端命令、回传清单、失败判定与结果模板）；
   - 新增跨平台 ui runner、可执行 E2E runner（五课 smoke + 02 UCE + 芯片 CHIP-01…12）与规格 md；
   - 收口 ISSUES：新增 L7-027，更新 019/020/021/022/023/024/017/026 状态；同步 RSI 四件套。
4. 本轮**本地未复跑**任何构建/浏览器；Wave 2 结果仅作归档基线，云端日志回来前不得判通过。

## 2. 产出文件（绝对路径）

### QA 问题单与云端验证包
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\docs\deepseek\qa\ISSUES.md`（27 条）
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\docs\deepseek\qa\CLOUD_VERIFY.md`（云端执行总说明）
- 归档走查证据：`docs/deepseek/qa/walkthrough/`（`result.json`、`probe.json`、`sim-tests.log`、`ui-tests.log`、`lab-next-build.log`、`shots/`）
- 归档基线：`docs/deepseek/qa/baseline/`（check-analog / check-resources / check-old-untouched / probe-lab-next / perf-baseline）

### 测试工程（云端可执行）
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\tests\ui\run-tests.mjs`（跨平台 ui runner，等价原 `run-tests.ps1`）
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\tests\e2e\run-e2e.mjs`（smoke + 02 UCE + CHIP-01…12，等 `window.__lab`/`window.__lab.ready`）
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\tests\e2e\chip-flow.e2e.spec.md`（规格：SMOKE-01…05、CHIP-01…12、02 UCE、矩阵 C1–C8）
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\tests\e2e\README.md`

### RSI 四件套
- `docs/deepseek/RSI/PLAYBOOK.md`、`STATE.json`、`QUEUE.md`、`LOG.md`

### Wave 1 基线脚本（保留，云端可复跑）
- `tools/qa/check-resources.mjs`、`check-old-untouched.mjs`、`probe-lab-next.mjs`、`perf-baseline.mjs`、`run-baseline.ps1`、`e2e-driver/walkthrough.mjs`、`e2e-driver/probe.mjs`

## 3. 问题单统计（Wave 3 收口，共 27 条）

| 级别 | 数量 | 状态 | ID |
|---|---|---|---|
| P0 | 2 | open | L7-001、L7-002 |
| P1 旧版基线 | 7 | open（待云端复验） | L7-005、L7-006、L7-007、L7-008、L7-009、L7-010、L7-011 |
| P1 修复中 | 6 | fixing（待云端复验） | L7-019、L7-020、L7-021、L7-022、L7-023、L7-027 |
| P1 待云端复验 | 1 | pending-cloud | L7-024 |
| P2 open | 5 | open（旧版基线/跟踪） | L7-012、L7-013、L7-014、L7-015、L7-025 |
| P2 待云端复验 | 2 | pending-cloud | L7-017、L7-026 |
| verified | 4 | 已复核关闭 | L7-003、L7-004、L7-016、L7-018 |

### verified 结论（Wave 2，归档）
- **L7-003**：新版 09 报告频点统一 **800/900/950/1000/1050/1100/1200/1300 Hz**，与矩阵 §6.1 一致。
- **L7-004**：按 Wien 解析标称报 **994.7 Hz（R=16 kΩ、C=10 nF），并入 100 kΩ → 1071.3 Hz，并入 0.01 µF → 703.4 Hz**；旧 733.2/753.6/819.1/416.4/630.7 作废，仅历史对照；瞬态检测值仅供调试。
- **L7-016**：`lab.glb`（29,928,404 B，与源文件字节一致）+ `anchors.json`（13 锚点）落盘核验通过。
- **L7-018**：原 TS2554 构造签名问题已修复；当前 build 阻断见 L7-019。

### 本轮状态变更
| ID | 变更 | 说明 |
|---|---|---|
| L7-019 | open → fixing（D1） | tsc TS2564 props 未初始化；TS2345 chips 缺 state/rotationDeg；待云端 build 复验 |
| L7-020 | open → fixing（D2） | Worker 经典脚本 SyntaxError；求解挂起不回退同步；待云端复验模块 Worker 或自动回退 |
| L7-021 | open → fixing（D3） | trainer meshopt 未解码、afg 间歇 fetch 失败；待云端复验解码器/降级不阻塞装配 |
| L7-022 | open → fixing（D4） | 芯片控制器未装配、`app.chips` undefined；待云端复验 assembleChips 完成、流程可达 |
| L7-023 | open → fixing（D5） | 提示条阶段不同步、缺夹持/入座/压紧入口；待云端复验 |
| L7-027 | **新增**，fixing（D7） | 02 静态工作点口径：UCE≈6V 被误写为 Vc 对地 6V；合格判据 VCE=Vc−Ve∈[5.5,6.5]、VBE∈[0.55,0.75]；证据 `apps/lab3d/game/analog-course-guide.js:28` |
| L7-024 | open → pending-cloud（D9） | 新工程成片已是模电；旧 `render_fp_main*.png` 数电板书残留，待 Blender 放行重渲替换 |
| L7-017 | open → pending-cloud（D6） | 直达句柄已落；ready 事件/FPS 采样由 Lane 3 补后云端复验 |
| L7-026 | open → pending-cloud（D6） | 29.9MB GLB 加载慢/间歇 fetch 失败；重试/预取/ready 标志后云端复验 |

## 4. 交给 MainAgent 的待验命令清单（云端，单并发）

> 完整打包/排除/回传说明见 `CLOUD_VERIFY.md` §2–§5。云主机：2 核 4G Linux、Node 22、Python 3.12、Playwright 1.66、chromium。

```bash
# 0) 环境核对
node -v && npm -v

# 1) 安装依赖（根 + lab-next）
npm ci
cd apps/lab-next && npm ci && cd ../..

# 2) 旧版回归（对照 Wave 1 基线）
npm run check:analog

# 3) sim 测试 + props ID 校验
node apps/lab-next/tests/sim/build.mjs
node --test apps/lab-next/tests/sim/dist/*.test.js
node apps/lab-next/tests/sim/build-validate.mjs
node apps/lab-next/tests/sim/dist/validate-props.mjs

# 4) ui 测试（跨平台 runner）
node apps/lab-next/tests/ui/run-tests.mjs

# 5) 应用构建（V1，L7-019）
cd apps/lab-next && npm run build

# 6) E2E（V4/V5/V7；dist 已产出用 preview，缺失回退 dev）
node apps/lab-next/tests/e2e/run-e2e.mjs --server preview
# 或：node apps/lab-next/tests/e2e/run-e2e.mjs --server dev
```

**待验项映射**：
- V1 构建 tsc 0 错误 + dist 产出 → L7-019
- V2 sim Linux 复跑 + 02 UCE（VCE≈6.29 V ∈[5.5,6.5]）→ L7-001、L7-027
- V3 ui Linux 复跑 → L7-007、L7-008
- V4 芯片 CHIP-01…12 E2E → L7-001
- V5 五课直达 + ready 标志 → L7-017、L7-026
- V6 加载容错（Worker 回退/解码器/chips 不被阻塞）→ L7-020、L7-021、L7-022
- V7 截图与 console/pageErrors/requestFailed/badResponses 汇总 → 全部

**回传目录**：`docs/deepseek/qa/cloud-runs/<YYYY-MM-DD>/`（`result.json`、`shots/`、`server.log`、`sim-tests.log`、`ui-tests.log`、`build.log`、`validate-props.log`）。

## 5. 归档基线（Wave 2 本地记录，未在 Wave 3 复跑）

| 检查 | 命令 | 归档结果 | 摘要 |
|---|---|---|---|
| sim 测试 | `node --test …/sim/dist/*.test.js` | 35/35 通过 | 故障码 seated/reversed/misaligned/loose/missing 带电气后果；09 报 994.7/1071.3/703.4 Hz。用例数 45 vs 35 口径待云端对齐 |
| ui 测试 | `run-tests.ps1` | 36/36 通过 | 五课 CourseSpec 与报告/复核组件就绪；09 频点八行 |
| 新应用构建 | `npm run build` | **失败（归档）** | tsc 2 错误：TS2564 SceneApp.ts:43；TS2345 SceneApp.ts:233（L7-019，修复中） |
| dev 探针 | `probe.mjs` | partial（归档） | 直达成功、lab.glb 200；`app.chips` 未装配（L7-022）、Worker SyntaxError（L7-020）、trainer/afg 降级（L7-021） |
| 旧版回归 | `npm run check:analog` | 通过（归档） | 01/02/05/08/09 全绿；旧目录零改动 |

## 6. 阻塞与未完成项

1. **D1/L7-019**：build 被 tsc 阻断，dist 无法产出，云端打包与真机走查受阻（修复中）。
2. **D4/L7-022**：芯片控制器工位未装配，查看/夹持/入座/拔出不可达，L7-001 无法复验关闭（修复中）。
3. **D2/L7-020**：Worker 报错后不回退同步，仿真读数挂起（修复中）。
4. **D9/L7-024**：旧数电板书待 Lane 5 Blender 放行后重渲替换；新工程成片已为模电主题。
5. **待联调/待真机**：芯片电气后果是否反映到仪表读数、真实芯片 GLB 丝印/缺口/1 脚圆点可读性、帧率与手感、01/05/08/09 逐课板书截图，需云端或有头会话复核。
6. **口径待对齐**：sim 用例数 45（README）vs 35（本地晚跑），以云端 runner 实际计数为准；L7-002 台面状态持久化覆盖范围待云端复验。

## 7. 跨 lane 需求（请 Chief 协调）

- **Lane 3 app**：修 L7-019 类型对齐、L7-020 模块 Worker/同步回退、L7-021 解码器/容错、L7-022 装配编排、L7-023 提示条状态机与入口；暴露 ready 事件/调试句柄（L7-017）。
- **Lane 5 scene**：放行后重渲 L7-024 数电板书；评估 29.9MB GLB 压缩/预取（L7-026）；补逐课板书截图。
- **Lane 2 sim**：跟踪 L7-025 极限环≈648Hz 模型局限；确认芯片故障码与 BenchInput 契约收口（配合 L7-019）；落 02 UCE 断言（L7-027）。
- **Lane 4 ui**：02 口径同步到引导/记录表（L7-027）；09 报告页频点/数值真机复核；记录表单一实现与持久化键核对（L7-007）。
- **Lane 1 sop**：矩阵 §5.1 芯片 C1–C8、§6.1 09 口径已与 qa e2e 规格映射；02 UCE 判据订正后同步 e2e。
- **Lane 6 props**：核对 trainer/afg GLB 压缩格式与可加载性（L7-021）；09 并入件端口 ID 对齐（L7-009）。
