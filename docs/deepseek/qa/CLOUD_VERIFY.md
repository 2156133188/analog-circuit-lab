# 云端验证包说明（CLOUD_VERIFY.md · Lane 7 qa）

> 交接对象：**MainAgent**（在云主机 2 核 4G Linux，Node 22、Python 3.12、Playwright 1.66、chromium；无 Blender、无独显）统一打包执行，单并发。
> 本地 Windows 不跑浏览器/构建/dev/preview（`docs/deepseek/team/RESOURCE_POLICY.md`）。本文所有「已知结果」来自 12-21 本地真实日志；未在云端复跑的项一律标「待云端验证」，不编造通过。
> 仓库根：`G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab`，分支 `deepseek/lab-rewrite`（工作树，未提交）。

## 1. Wave 1 已知结果与待验清单一览

### 1.1 已知（本地真实日志，归档对照）

| 项 | 上次本地结果 | 证据 | 备注 |
|---|---|---|---|
| 旧版回归 `npm run check:analog` | **全绿**：01 0.800 Vrms / diode 0.652 V；02 8.087 V / 0.436 Vpp；05 共模 1.2646 / 差模 0.0001 Vpp；08 六种组态通过；09 旧内核 733.2 Hz（并入 100k 753.6 Hz） | `docs/deepseek/qa/baseline/check-analog.log` | 09 旧 733.x 口径已作废，仅历史对照（L7-004） |
| sim 测试 | 记录 **45 例**（golden 21 + golden-values 10 + chip 12 + client 2），上次本地 **45/45**；qa 12-21 晚另一次本地跑出 **35/35**（用例口径待对齐） | `apps/lab-next/tests/sim/README.md`；`docs/deepseek/qa/walkthrough/sim-tests.log` | **用例数与通过数需云端复跑对齐**，以云端真实日志为准 |
| ui 测试 | 上次本地 `run-tests.ps1` **36/36** | `docs/deepseek/qa/walkthrough/ui-tests.log` | 云端用跨平台 `run-tests.mjs` 复跑 |
| props 校验 | missing=0 / extra=0：trainer 354 端口、seats 13、kits、leads 12、boards 5、chips.uA741、tools.chip-clip | `apps/lab-next/tests/sim/validate-props.ts`；TEAM_STATE §4 | 云端 `build-validate.mjs` 复跑 |
| 场景资产 | `lab.glb` 29,928,404 B（与 Blender 源文件字节一致）+ `anchors.json`（13 锚点）已就位 | `apps/lab-next/public/assets/lab/`；L7-016 verified | 大文件随包取舍见 §2.3 |

### 1.2 待云端验证（本轮主目标）

| 编号 | 待验项 | 关联问题单 | 期望（通过判据） |
|---|---|---|---|
| V1 | `apps/lab-next` 构建：`tsc --noEmit && vite build` | L7-019 | tsc 0 错误；vite 产出 dist；无阻断报错 |
| V2 | sim 测试在 Linux 复跑（含 02 UCE 断言、芯片故障码） | L7-001、L7-027 | 用例全 pass；02 默认 bias=0.5 对应 VCE≈6.29 V ∈ [5.5,6.5]；芯片 seated/reversed/misaligned/loose/missing 电气后果正确 |
| V3 | ui 测试在 Linux 复跑 | L7-007、L7-008 | 五课 CourseSpec、评分、草稿往返全 pass |
| V4 | 芯片全流程 E2E（CHIP-01…12） | L7-001 | 查看丝印/夹持/对准/入座/压紧/反插/偏位/未压紧/拔出/换片/空座/Esc 恢复；故障有真实读数反馈，可恢复 |
| V5 | 五课直达 + ready 标志 | L7-017、L7-026 | `?lab=01/02/05/08/09` 直达可用；`window.__lab.ready` 可被零延时等待；就绪耗时记录 |
| V6 | 加载容错 | L7-020、L7-021、L7-022 | Worker 模块加载成功或自动回退同步；meshopt 解码器注册；任一器材失败/超时不阻塞 `assembleChips()`；无 `Failed to fetch` 未处理 |
| V7 | 截图与控制台汇总 | 全部 | 五课 + 芯片流程截图落档；console error / pageerror / requestfailed / badResponses 汇总 |

## 2. 打包文件清单

### 2.1 纳入包内

| 路径 | 内容 | 说明 |
|---|---|---|
| `apps/lab-next/` | `src/`、`public/assets/`、`tests/`、`package.json`、`tsconfig*.json` | 新应用；排除 `node_modules/`、`dist/`（可重建） |
| `apps/lab3d/` | 旧版源码与回归脚本 `check-analog-v2.mjs` | 只读归档，供 V2/旧版对照；不修改 |
| `apps/lab2d/` | 2D 原型 | 只读归档 |
| `art/` | props 文档/清单/预览（`art/props/**`） | 不含大渲染图 |
| `docs/deepseek/` | 契约、SOP、qa、RSI、team 全部文档 | 含本说明与 ISSUES |
| `tools/` | qa 基线脚本（`check-resources.mjs`、`check-old-untouched.mjs`、`probe-lab-next.mjs`、`perf-baseline.mjs`、`run-baseline.ps1`、`e2e-driver/`） | Wave 1 基线，云端可复跑 |
| `package.json`、`package-lock.json`（根，若存在） | 根工程依赖 | `npm ci` 输入 |

### 2.2 排除项

- 所有 `**/node_modules/`（云端 `npm ci` 重装）。
- `apps/lab-next/dist/`、`apps/lab3d/game/runtime.js`（构建产物，可重建）。
- `lab-blender/` 本地大文件、Blender 工程与渲染大图（Lane 5 暂停，不随包）。
- `.git/`、临时/缓存目录、`*.log` 以外的个人产物。

### 2.3 lab.glb（29.9 MB）随包取舍

- **默认建议随包**：保证 3D 场景与锚点挂载在云端可验（V5/V6 依赖）。
- 若包体/传输受限，可排除 `apps/lab-next/public/assets/lab/lab.glb`，云端从仓库 `public/assets/lab/` 单独取回；**`anchors.json` 必须随包**（小文件，锚点定义）。
- 校验基准：`lab.glb` 29,928,404 字节；`anchors.json` 含 bench/camera/trainer/psu/afg/scope/millivolt/dmm/handout/report/chip.tray/chip.clip 共 13 锚点。

## 3. 打包命令

### 3.1 Linux（云主机，tar）

```bash
# 在仓库根目录
tar -czf ../lab-next-verify-$(date +%F).tar.gz \
  apps/lab-next apps/lab3d apps/lab2d art docs/deepseek tools \
  package.json package-lock.json \
  --exclude='**/node_modules' --exclude='**/dist' --exclude='**/runtime.js'
```

### 3.2 Windows（本机，Compress-Archive 或 bsdtar）

```powershell
# 选项 A：Compress-Archive
Compress-Archive -Path apps/lab-next,apps/lab3d,apps/lab2d,art,docs/deepseek,tools,package.json,package-lock.json `
  -DestinationPath lab-next-verify.zip -Force

# 选项 B：bsdtar（Windows 10+ 自带 tar）
tar -czf lab-next-verify.tar.gz apps/lab-next apps/lab3d apps/lab2d art docs/deepseek tools package.json package-lock.json `
  --exclude='**/node_modules' --exclude='**/dist' --exclude='**/runtime.js'
```

## 4. 云端逐步执行命令

> 顺序即依赖顺序；同一时刻只跑一个 npm/node 命令（单并发）。所有日志落 `docs/deepseek/qa/cloud-runs/<YYYY-MM-DD>/`。

### 4.0 环境核对

```bash
node -v    # 期望 v22.x
npm -v     # 期望 10.x
```

### 4.1 安装依赖（根 + lab-next）

```bash
# 根工程（esbuild、three 等）
npm ci
# 新应用（vite、typescript、@types）
cd apps/lab-next && npm ci && cd ../..
```

### 4.2 旧版回归（对照 Wave 1 基线）

```bash
npm run check:analog
# 期望：01/02/05/08/09 全绿；09 对外报 Wien 标称 994.7 Hz（并入 100k 1071.3、并入 0.01µF 703.4），不使用旧 733.x 检测值判分
```

### 4.3 sim 测试 + props ID 校验

```bash
# 打包 sim 测试到 dist/
node apps/lab-next/tests/sim/build.mjs
# Node 22 自带 runner 执行
node --test apps/lab-next/tests/sim/dist/*.test.js

# props 查表 ↔ props.json ID 集合校验（打包后执行）
node apps/lab-next/tests/sim/build-validate.mjs
node apps/lab-next/tests/sim/dist/validate-props.mjs
```

期望：sim 全 pass（用例数以云端 runner 实际计数为准，对齐 45 例口径）；props missing=0 / extra=0。

### 4.4 ui 测试（跨平台 runner，等价原 run-tests.ps1）

```bash
node apps/lab-next/tests/ui/run-tests.mjs
```

期望：course-spec / scoring / draft-roundtrip 全 pass（上次本地 36/36）。

### 4.5 新应用构建（V1）

```bash
cd apps/lab-next && npm run build
```

期望：`tsc --noEmit` 0 错误 → `vite build` 产出 `dist/`。当前已知阻断：TS2564（`SceneApp.ts:43` props 未初始化）、TS2345（chips 缺 `state/rotationDeg`，类型漂移）——见 L7-019，待 Lane 3 修复后复验。

### 4.6 Playwright E2E（V4/V5/V7）

```bash
# dist 已产出：用 preview
node apps/lab-next/tests/e2e/run-e2e.mjs --server preview

# 若 dist 缺失或构建未过：回退 dev（只读验证，不打包）
node apps/lab-next/tests/e2e/run-e2e.mjs --server dev
```

runner 行为：
- 五课直达 smoke（`?lab=01/02/05/08/09`），等 `window.__lab` / 可选 `window.__lab.ready`，记录 `readyMs`，逐课截图；
- 02 静态工作点 UCE 校验：读数已挂 `app.hudReadings` 时断言 `VCE=Vc−Ve ∈ [5.5,6.5]`、`VBE ∈ [0.55,0.75]`；未暴露记 `pending/待联调`；
- 芯片 CHIP-01…12 流程：查看 → 夹持 → 对准 → 入座 → 压紧 → 反插 → 偏位 → 未压紧 → 拔出 → 换片 → Esc → 空座 → 复位重走；
- 采集 console error、pageerror、requestfailed、badResponses。

环境 flags（runner 内置）：`--use-gl=swiftshader --disable-gpu --disable-dev-shm-usage`。

## 5. 输出 / 日志 / 截图回传清单

目录：`docs/deepseek/qa/cloud-runs/<YYYY-MM-DD>/`（`<YYYY-MM-DD>` 取云端执行日，或环境变量 `RUN_DATE`）。

| 文件 | 内容 |
|---|---|
| `result.json` | smoke 列表、chipFlow 提示/按钮、uceCheck、console/pageErrors/requestFailed/badResponses、就绪耗时、错误汇总 |
| `shots/course-<id>.png` | 五课直达截图（01/02/05/08/09） |
| `shots/course-02-uce.png` | 02 工作点读数截图 |
| `shots/chip-01…12-*.png` | 芯片流程各阶段截图 |
| `server.log` | dev/preview 服务端输出 |
| `sim-tests.log` | §4.3 sim 测试原始输出（用例数/pass/fail/数值表） |
| `ui-tests.log` | §4.4 ui 测试原始输出 |
| `build.log` | §4.5 构建原始输出（tsc + vite） |
| `validate-props.log` | §4.3 props ID 校验输出 |

## 6. 失败判定与结果模板

### 6.1 判定原则

- 任何 `pageerror`、未处理 `Failed to fetch`、tsc 错误、测试 fail、芯片故障无读数反馈，均记 **fail**；不得用占位几何/默认读数判通过。
- 读数链路未联调：记 **pending（待联调）**，不算 fail 也不算 pass，并在 ISSUES 回写阻塞。
- 仿真只允许按 Wien 解析标称报教学读数；瞬态检测值（`oscDetectedHz`）仅供调试，不进 UI/报告/判分（L7-004、L7-025）。

### 6.2 回传结果模板（填到 `docs/deepseek/team/qa.md` 与 ISSUES）

| 检查项 | 命令 | 期望 | 实际（云端日志/截图） | 结论 pass/fail/pending | 关联 ID |
|---|---|---|---|---|---|
| 旧版回归 | `npm run check:analog` | 五课全绿 |  |  | L7-004 |
| sim 测试 | `node --test …/sim/dist/*.test.js` | 全 pass，02 VCE≈6.29 V |  |  | L7-001、L7-027 |
| props 校验 | `node …/build-validate.mjs && node …/validate-props.mjs` | missing=0/extra=0 |  |  | L7-009 |
| ui 测试 | `node …/run-tests.mjs` | 全 pass |  |  | L7-007、L7-008 |
| 应用构建 | `npm run build` | tsc 0 错误 + dist 产出 |  |  | L7-019 |
| 五课直达 | `run-e2e.mjs` smoke | 五课可直达、ready 可用 |  |  | L7-017、L7-026 |
| 芯片流程 | `run-e2e.mjs` chipFlow | CHIP-01…12 全通过 |  |  | L7-001 |
| 02 UCE | `run-e2e.mjs` uceCheck | VCE ∈ [5.5,6.5]，VBE ∈ [0.55,0.75] |  |  | L7-027 |
| 加载容错 | 控制台/日志 | 无未处理 fetch 失败；chips 不被阻塞 |  |  | L7-020、L7-021、L7-022 |

### 6.3 回写要求

- fail 项：在 `ISSUES.md` 新建或更新条目，附现象、证据（文件:行号 / 截图路径 / 日志片段）、归属 lane、状态。
- pending 项：注明阻塞点与依赖 lane；不标记 verified。
- 云端真实日志优先于本地记录；本地未复跑的结论不得写「已通过」。
