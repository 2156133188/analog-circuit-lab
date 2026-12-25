# 云端验证包说明（CLOUD_VERIFY.md · Lane 7 qa）

> 交接对象：**MainAgent**（在云主机 2 核 4G Linux，Node 22、Python 3.12、Playwright 1.66、chromium；无 Blender、无独显）统一打包执行，单并发。
> 本地 Windows 不跑浏览器/构建/dev/preview（`docs/deepseek/team/RESOURCE_POLICY.md`）。本文结果分两类：**云端实跑**（2026-12-22，clone `deepseek/lab-rewrite@cacd74c`，日志在云主机 `/home/user/cloud-ci/repo/docs/deepseek/qa/cloud-runs/2026-12-22/`）与**归档基线**（12-21 本地日志）；未在云端复跑的项一律标「待云端验证」，不编造通过。
> 仓库根：`G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab`，分支 `deepseek/lab-rewrite`（工作树，未提交）。

## 0. Wave 4 云端实跑结果（2026-12-22，真实日志摘录）

> **Wave 5 复验口径更新（Chief 回传，2026-12-22）**：`check` exit 0；sim **49/49**；props **missing=0 / extra=0**；ui **42/42**；`build` **exit 0（tsc 0 错）**。E2E preview 云端后台跑，result.json 待回传；下文 Wave 4 表中 L7-019/028/032 已随复验收口，L7-029/030/031 待 E2E 判定。新增 layout 断言（L7-033 / T5-10）与判读口径见 `E2E_RESULT_RUBRIC.md`。
>
> **Wave 5b 归集**：T5-APP-01…09（Lane 3 并发重入/孤儿/取消持久化/监听退订/故障码/机位包围盒/曝光/资源并行）已修待云验；T5-APP-10 观察、T5-APP-11 待产品确认、T5-SIM-04 08 积分微分口径对齐中。
>
> **Wave 5c 归集（Lane 4 T5-UI，本地 ui 46/46 pass、全仓 tsc exit 0，待云端 build 复验）**：T5-UI-01 05 CMRR 分档（尾电阻 30–40 dB/恒流源 75–87 dB，Ad/Ac rel 0.15）；T5-UI-02 02 gain rel 0.15(20.45)、Ri 7.48kΩ/Ro 2.37kΩ rel 0.20、移除悬空 `in_` 键；T5-UI-03 01 二极管 band 0.4–0.9 V(黄金 0.652)；T5-UI-04 08 积分退回 text/方向门 >0.0005 Vpp、调零 <0.05 V(黄金 0.0111 仅 note)、微分选学不进必做表；T5-UI-05 09 反馈 Ui 0.500/Uo 2.745/Uf 0.499/RF+RP 6kΩ/AuF 5.49 rel 0.15、F 0.167 误差 <0.001、闭环 Uo 8.660 rel 0.15、648Hz 仅披露；T5-UI-06 parseNumeric 宽松归一；T5-UI-07 report-reader 索引签名错误已修，**关闭 T5-SIM-05**。待开放：T5-UI-08 02 四档黄金回填、T5-UI-09 09 静态六格待实物、T5-UI-10 调零键兜底观察、T5-UI-11 报告框位对位截图走查、T5-SOP-04 静态谓词待 Lane 3 暴露 ctx 字段。本地 `node_modules` 缺 typescript/vite/@types，无法本地跑 `tsc --noEmit`；本地类型验证以云端 `npm run build` exit 0 硬检为准。
>
> **Wave 6 第 1 项（L7-038，runner 侧补强，本地 `node --check` exit 0、`_mock-api-check.mjs` PASS）**：1366×768 视口由仅测 01 扩到五课 layout-only；layoutCheck 新增按钮文本宽度遥测（chars/fontSize/whiteSpace/scrollW/clientW）与 nowrap 强制、guide 溢出必须可滚到底、读数卡行与 span 横向溢出校验、面板 backdropFilter 必须 none（性能守卫，不再要求 blur）；截图 `timeout:60000`/`animations:'disabled'`/`caret:'hide'`；layout 轮次 7→11。**首轮云端实跑（`6e7dbe3`）暴露 `context.setViewportSize` 非 Playwright API（TypeError 级联关闭上下文）**：已改 `page.setViewportSize`，每轮 `try/catch/finally` 复位 1600×1000、失败隔离不污染主上下文；全文件扫描 `context.*` 仅剩合法 `newPage`。静态推算「旋转 180° 重对齐」在 290px 面板内可能 nowrap 溢出，以云端截图与 `scrollW>clientW` 断言为准。判读口径见 `E2E_RESULT_RUBRIC.md` §3.5。

### 通过
| 项 | 云端结果 | 证据/备注 |
|---|---|---|
| 依赖安装 | `npm ci` 根 + lab-next 成功 | 云主机真实执行 |
| 旧版回归 | `npm run check:analog` exit 0 | 01/02/05/08/09 全绿 |
| sim 测试 | **49/49 pass**（以 49 为准） | 芯片故障码与 09 标称频率随 sim 复跑；用例数口径对齐为 49 |
| props 校验 | exit 0，**missing=0**；但存在 extra-in-sim 与 components 缺口（见 L7-032） | 08 extra-in-sim 24 个 `KIT.R*/C*/K*` 节点；01/02/05/08/09 `kits[].components` 缺失提示，由 Lane 2/Lane 6 处理 |
| E2E smoke | 五课直达 **5/5** 标题正确；readyMs 3660–4660ms；**pageErrors=0、badResponses=0**；18 张截图 | 仅证明直达与首屏可用；芯片流程见下，未通过 |

### 失败 / 未验证（待修复后重跑）
| 编号 | 问题 | 云端证据 | 归属 |
|---|---|---|---|
| L7-019 | `npm run build` exit 2，**tsc 15 个错误**（清单见 §4.5）；dist 未产出 | 云端 build 日志；错误分布 Lane 2 14 + Lane 3 1 | 2 sim · 3 app |
| L7-028 | ui **40/42**：01 `reportValueKey` 与 `fieldRefMap` 键映射非法（字段引用 28 ≠ 输入格 32）；01 草稿按 `page:field` 键评分缺字段引用 `fwd_13` | 云端 ui-tests.log | 4 ui |
| L7-029 | CHIP-01…12 仅 12 次快照，全部停在「正在加载实验室场景模型（lab.glb，约 29.9 MiB）…」，hint 仍托盘、按钮仅「查看芯片」；**不算通过**。根因（云端旧快照）：`window.__lab.ready` 在 lab.glb 加载完成前置 true；未暴露 `app/hudReadings`，uceCheck 永远 pending（readings={}）。v0.5 契约已收紧 ready 语义并交付 `hudReadings/simOutput/chip` 探针与 `app.setRotationDeg` 钩子，待重跑复验 | 云端 chipFlow 快照与 result.json；CONTRACT §6.5.6 | 3 app · 7 qa |
| L7-030 | `run-e2e.mjs` 路径 bug：`repoRoot = path.resolve(here,'..','..','..')` 少一级；云端临时 sed 改四级才跑通。**仓库内已正式改为四级** | 本 runner | 7 qa |
| L7-031 | 控制台 1 条 404（疑似 favicon）。**已由 Lane 3 在 `index.html` 加 `<link rel="icon" href="data:,">` 消除**；runner 记录 404 URL/类型便于确认，待云端复验 404=0 | 云端 console；`apps/lab-next/index.html` | 3 app · 7 qa |
| L7-032 | validate-props：08 extra-in-sim 24 节点 + 五课 `kits[].components` 缺失提示 | 云端 validate-props 日志 | 2 sim · 6 props |

> 备注：`assets/lab/lab.glb net::ERR_ABORTED` ×2 为切课时页面卸载取消 fetch，**属预期**；runner 已按「导航导致的 ERR_ABORTED 不计失败」分类，其它 requestFailed 必须失败。

## 1. Wave 1 已知结果与待验清单一览

### 1.1 已知（Wave 4 云端实跑 + 归档基线对照）

| 项 | 云端结果（2026-12-22） | 归档基线（12-21 本地） | 备注 |
|---|---|---|---|
| 旧版回归 `npm run check:analog` | **exit 0 全绿** | 01 0.800 Vrms / diode 0.652 V；02 8.087 V / 0.436 Vpp；05 共模 1.2646 / 差模 0.0001 Vpp；08 六种组态通过；09 旧内核 733.2 Hz | 09 旧 733.x 口径已作废，仅历史对照（L7-004）；云端对外报 Wien 标称 994.7/1071.3/703.4 Hz |
| sim 测试 | **49/49 pass**（以 49 为准） | 本地曾 35/35（README 旧记 45 例，口径已由云端对齐为 49） | 芯片故障码 seated/reversed/misaligned/loose/missing 带电气后果；09 解析标称随 sim 复跑 |
| ui 测试 | **40/42**（L7-028 两例 fail，Lane 4 修） | 本地曾 36/36 | 云端用跨平台 `run-tests.mjs` 复跑；目标 42/42 |
| props 校验 | exit 0，missing=0；extra-in-sim 24 节点（08）+ 五课 `kits[].components` 缺口提示（L7-032） | missing=0 / extra=0：trainer 354 端口、seats 13、kits、leads 12、boards 5、chips.uA741、tools.chip-clip | 云端 `build-validate.mjs` 复跑；extra/components 缺口待 Lane 2/6 处理或给白名单 |
| E2E smoke | 五课直达 5/5 标题正确，readyMs 3660–4660ms，pageErrors=0，badResponses=0，18 张截图 | 本地仅 dev 探针 partial | 芯片流程未通过（L7-029） |
| 场景资产 | `lab.glb` 29,928,404 B（与源文件字节一致）+ `anchors.json`（13 锚点）就位 | 同左，L7-016 verified | 大文件随包取舍见 §2.3 |

### 1.2 云端验证状态（Wave 4 实跑后；待修复项重跑）

| 编号 | 待验项 | 关联问题单 | 云端状态（2026-12-22） | 期望（通过判据，重跑目标） |
|---|---|---|---|---|
| V1 | `apps/lab-next` 构建：`tsc --noEmit && vite build` | L7-019 | **fail**：exit 2，tsc 15 错误（清单 §4.5），dist 未产出 | tsc 0 错误；vite 产出 dist；无阻断报错 |
| V2 | sim 测试在 Linux 复跑（含 02 UCE 断言、芯片故障码） | L7-001、L7-027 | **pass**：49/49 | 保持全 pass；02 默认 bias=0.5 对应 VCE≈6.29 V ∈ [5.5,6.5]；芯片 seated/reversed/misaligned/loose/missing 电气后果正确 |
| V3 | ui 测试在 Linux 复跑 | L7-007、L7-008、L7-028 | **partial**：40/42（01 键映射、草稿反向映射两例 fail） | 42/42：五课 CourseSpec、评分、草稿往返全 pass |
| V4 | 芯片全流程 E2E（CHIP-01…12） | L7-001、L7-029 | **未通过**：12 次快照均停在 lab.glb 加载，hint 托盘、按钮仅查看 | 查看丝印/夹持/对准/入座/压紧/反插/偏位/未压紧/拔出/换片/空座/Esc 恢复；故障有真实读数反馈，可恢复 |
| V5 | 五课直达 + ready 标志 | L7-017、L7-026 | **pass**：5/5 标题正确，readyMs 3660–4660ms；但 ready 置位过早（L7-029） | `?lab=01/02/05/08/09` 直达可用；`window.__lab.ready` 在场景加载完成后才置 true；就绪耗时记录 |
| V6 | 加载容错 | L7-020、L7-021、L7-022 | 待重跑：sim 49/49 说明仿真链路可用；Worker/解码器/装配编排待 build 与 E2E 复验 | Worker 模块加载成功或自动回退同步；meshopt 解码器注册；任一器材失败/超时不阻塞 `assembleChips()`；无 `Failed to fetch` 未处理 |
| V7 | 截图与控制台汇总 | 全部 | 部分：18 张 smoke 截图；console 1 条 404（L7-031）；chipFlow 截图停在加载 | 五课 + 芯片流程截图落档；console error / pageerror / requestfailed / badResponses 汇总；404=0 |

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
# Playwright 驱动（不下载浏览器；用系统 chromium，见 §4.7）
cd apps/lab-next && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --no-save playwright-core@1.66.0 && cd ../..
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

期望：sim **49/49** 全 pass（用例数以云端 runner 实际计数为准）；props missing=0、**extra-in-sim=0**、五课 `kits[].components` 无缺口（除非 Lane 2 给出白名单）。Wave 4 云端现状：missing=0，但 08 extra-in-sim 24 个 `KIT.R*/C*/K*` 节点 + 五课 components 缺口提示（L7-032）。

### 4.4 ui 测试（跨平台 runner，等价原 run-tests.ps1）

```bash
node apps/lab-next/tests/ui/run-tests.mjs
```

期望：**42/42** 全 pass。Wave 4 云端现状：40/42，fail 两例——01 `reportValueKey` 与 `fieldRefMap` 键映射非法（字段引用 28 ≠ 输入格 32）、01 草稿反向映射缺字段引用 `fwd_13`（L7-028，Lane 4 修）。

### 4.5 新应用构建（V1）

```bash
cd apps/lab-next && npm run build
```

期望：`tsc --noEmit` 0 错误 → `vite build` 产出 `dist/`。

**Wave 4 云端实测：exit 2，tsc 15 个错误**（L7-019；Lane 2 14 + Lane 3 1）：

| # | 位置 | 错误 | 归属 |
|---|---|---|---|
| 1 | `src/scene/SceneApp.ts(191,87)` | TS2694 类型 `GLTF` 未找到（Three GLTF 类型引用） | 3 app |
| 2 | `src/sim/kernel.ts(27-29)` | `DeviceModel` 缺字段 `n` | 2 sim |
| 3 | `src/sim/network.ts(212,213)` | 元件缺节点 `a` / `b` | 2 sim |
| 4 | `src/sim/network.ts(221)`（×2） | 节点引用类型 `string|undefined` 不可用 | 2 sim |
| 5 | `src/sim/network.ts(326,330,333)` | 元件缺节点 `a` / `b` | 2 sim |
| 6 | `src/sim/network.ts(384,388)` | 节点引用类型 `string|undefined` 不可用 | 2 sim |
| 7 | `src/sim/solve.ts(96)` | `phase` 类型 `string` 不能赋给 `ChipPhase` | 2 sim |
| 8 | `src/sim/solve.ts(172)` | `Float64Array` 不能赋给 `number[]` | 2 sim |

> 上表按云端摘录归并；重跑后以 `build.log` 逐条行号为准。旧 Wave 2 记录的 TS2564/TS2345 已被本轮新错误取代，不沿用。

### 4.6 Playwright E2E（V4/V5/V7）

```bash
# dist 已产出：用 preview
node apps/lab-next/tests/e2e/run-e2e.mjs --server preview

# 若 dist 缺失或构建未过：回退 dev（只读验证，不打包）
node apps/lab-next/tests/e2e/run-e2e.mjs --server dev
```

runner 行为（Wave 4 修订版）：
- 五课直达 smoke（`?lab=01/02/05/08/09`）：轮询等 `window.__lab.ready === true` 且场景加载未被标记未完成（`labLoaded !== false`，超时 90s，可用 `E2E_READY_TIMEOUT` 覆盖）；记录 `readyMs`，逐课截图；超时计入 `failures`，不记通过；
- 02 静态工作点 UCE 真值判定：轮询 `simOutput` / `hudReadings.nodeVoltages` 非空（默认进课已求解上电；`hudReadings.powered===false` 记 fail）；电极键以 **`B`、`C`、`E`** 为主，兼容 `KIT.B/KIT.C/KIT.E`（缺键在 error 中列明）；断言 `VCE=C−E ∈ [5.5,6.5]`、`VBE=B−E ∈ [0.55,0.75]`；**读数缺失或越界记 fail（不再 pending）**。默认 bias=0.5 参考：B≈2.464、C≈8.096、E≈1.803 → VCE≈6.293、VBE≈0.661；
- 芯片 CHIP-01…12 流程：按 `chip-hint.ts` PHASE_ACTIONS 真实状态机点击提示条按钮（查看芯片 / IC 夹夹持 / 入座 / 压紧 / 拔出芯片 / 更换芯片 / 取消 / Esc）；**严格模式**：按钮找不到即记失败并写明期望文案 + 当前 hint/按钮列表，不静默继续。探针读 `window.__lab.chip`（`seatId/chipId/phase/state/rotationDeg/held`），每步断言阶段、持久态、旋转角、chipStatus 故障码；反插/插偏经 QA 钩子 **`window.__lab.app.setRotationDeg(180/60/0)`**（SceneApp 转发到 ChipController；仅 inspect/aligning 生效），调用后轮询探针 rotationDeg 到位（±1°）再入座；钩子缺失直接 fail，**禁止回写快照 rotationDeg**；断言 `reversed`/`misaligned` 与回显码 `chip_reversed`/`chip_misaligned`；压紧后 `chipStatus.ok===true`；重进 `?lab=08` 校验持久态可读；每步失败计入 `result.json` 失败项。
  - 状态机要点：`clamp()` 直达 aligning（不停 clamped，CHIP-03 不点「对准芯座」）；拔出后为 tray 态（只有「查看芯片」，无「从托盘取芯片」，该按钮仅 empty 态有）；「更换芯片」仅 seated 态；loose 态只有「重新压紧 / 拔出芯片」；
- 采集 console、pageerror、requestfailed、badResponses；导航导致的 `ERR_ABORTED` 单独归类到 `navigatedAborted` 不计失败，其它 requestFailed 必须失败；404 记录 URL 与资源类型。

环境 flags（runner 内置）：`--use-gl=swiftshader --disable-gpu --disable-dev-shm-usage`。

### 4.7 Playwright 浏览器准备（云主机）

云主机不下载 Playwright 自带浏览器，使用系统 chromium：

```bash
# 方式 A：直接指定系统 chromium（runner 读取环境变量 PLAYWRIGHT_CHROMIUM_PATH）
export PLAYWRIGHT_CHROMIUM_PATH=/usr/local/bin/chromium

# 方式 B：PLAYWRIGHT_BROWSERS_PATH 下软链到系统 chromium
export PLAYWRIGHT_BROWSERS_PATH=/home/user/pw-browsers
mkdir -p "$PLAYWRIGHT_BROWSERS_PATH"
ln -sf /usr/local/bin/chromium "$PLAYWRIGHT_BROWSERS_PATH/chromium-1259/chromium"
ln -sf /usr/local/bin/chromium "$PLAYWRIGHT_BROWSERS_PATH/chromium_headless_shell-1259/chromium-headless-shell"
```

驱动：§4.1 已 `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --no-save playwright-core@1.66.0`；runner 优先 `import('playwright')`，缺失回退 `playwright-core`。

### 4.8 Wave 4 修复后重跑顺序与期望

修复项（L7-019/028/029/032）合入后，云端按序单并发重跑；L7-030/031 已修待复验随本轮一并核验：

| 序 | 命令 | 期望 | 对应问题单 |
|---|---|---|---|
| 1 | `npm ci`（根 + lab-next） | 安装成功 | — |
| 2 | `npm run check:analog` | 五课全绿 | L7-004 |
| 3 | `node apps/lab-next/tests/sim/build.mjs && node --test apps/lab-next/tests/sim/dist/*.test.js` | **49+ 全 pass** | L7-001、L7-027 |
| 4 | `node apps/lab-next/tests/sim/build-validate.mjs && node apps/lab-next/tests/sim/dist/validate-props.mjs` | missing=0、extra-in-sim=0、无 `kits[].components` 缺口（除非 Lane 2 给白名单） | L7-009、L7-032 |
| 5 | `node apps/lab-next/tests/ui/run-tests.mjs` | **42/42** | L7-028 |
| 6 | `cd apps/lab-next && npm run build` | **exit 0**，tsc 0 错误，dist 产出 | L7-019 |
| 7 | `node apps/lab-next/tests/e2e/run-e2e.mjs --server preview`（dist 已建） | smoke **5/5**；chipFlow **12/12** 断言通过；uce **pass**；**layout 全过**（区域不重叠/视口内/底色+blur/WCAG≥4.5/按钮不换行不溢出；1600×1000 + 1366×768）；badResponses=0；404=0；pageErrors=0；导航 ERR_ABORTED 除外 | L7-029、L7-031、L7-017、L7-026、L7-033 |

## 5. 输出 / 日志 / 截图回传清单

目录：`docs/deepseek/qa/cloud-runs/<YYYY-MM-DD>/`（`<YYYY-MM-DD>` 取云端执行日，或环境变量 `RUN_DATE`）。

> 可读范围说明：Wave 4 日志在云主机（vm 环境）`/home/user/cloud-ci/repo/docs/deepseek/qa/cloud-runs/2026-12-22/`；本地 Windows 工作树 `docs/deepseek/qa/cloud-runs/` 当前不存在，**本地不可读**，需 Chief 在 vm 侧读取后转发；未在云端实跑的项一律标待云端验证。

| 文件 | 内容 |
|---|---|
| `result.json` | smoke 列表、chipFlow 每步阶段/状态/旋转角/chipStatus/断言结果、uceCheck（读数+VCE/VBE+verdict）、`layout` 每轮区域/断言明细、console/pageErrors/requestFailed/badResponses/navigatedAborted、就绪耗时、`failures` 汇总、`summary`/`ok` 闸门 |
| `shots/course-<id>.png` | 五课直达截图（01/02/05/08/09） |
| `shots/layout-<label>-<vw>x<vh>.png` | layout 断言失败截图（smoke 五课 + 1366×768 补测 + chipFlow 开始前） |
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
- 02 UCE：读数未暴露或越界记 **fail**（Wave 4 起不再记 pending）；仅当读数链路确属未联调且无法取到节点电压时，在 ISSUES 回写阻塞并标 pending，不标 pass。
- 导航导致的 `ERR_ABORTED`（切课卸载取消 fetch）不计失败；其它 `requestfailed` 必须失败。
- 仿真只允许按 Wien 解析标称报教学读数；瞬态检测值（`oscDetectedHz`）仅供调试，不进 UI/报告/判分（L7-004、L7-025）。

### 6.2 回传结果模板（填到 `docs/deepseek/team/qa.md` 与 ISSUES）

| 检查项 | 命令 | 期望 | 实际（云端日志/截图） | 结论 pass/fail/pending | 关联 ID |
|---|---|---|---|---|---|
| 旧版回归 | `npm run check:analog` | 五课全绿（Wave 4 已 exit 0） |  |  | L7-004 |
| sim 测试 | `node --test …/sim/dist/*.test.js` | 49/49，02 VCE≈6.29 V |  |  | L7-001、L7-027 |
| props 校验 | `node …/build-validate.mjs && node …/validate-props.mjs` | missing=0、extra-in-sim=0、components 无缺口（或白名单） |  |  | L7-009、L7-032 |
| ui 测试 | `node …/run-tests.mjs` | 42/42 |  |  | L7-007、L7-008、L7-028 |
| 应用构建 | `npm run build` | tsc 0 错误 + dist 产出 |  |  | L7-019 |
| 五课直达 | `run-e2e.mjs` smoke | 五课可直达、ready 在加载完成后置 true |  |  | L7-017、L7-026、L7-029 |
| 芯片流程 | `run-e2e.mjs` chipFlow | CHIP-01…12 全通过（阶段/状态/故障码断言） |  |  | L7-001、L7-029 |
| 02 UCE | `run-e2e.mjs` uceCheck | VCE=C−E ∈ [5.5,6.5]，VBE=B−E ∈ [0.55,0.75]；缺键/缺读数 fail 并列明缺键 |  |  | L7-027 |
| 加载容错 | 控制台/日志 | 无未处理 fetch 失败；chips 不被阻塞；404=0（favicon 已由 Lane 3 加 `data:,` icon，待复验） |  |  | L7-020、L7-021、L7-022、L7-031 |

### 6.3 回写要求

- fail 项：在 `ISSUES.md` 新建或更新条目，附现象、证据（文件:行号 / 截图路径 / 日志片段）、归属 lane、状态。
- pending 项：注明阻塞点与依赖 lane；不标记 verified。
- 云端真实日志优先于本地记录；本地未复跑的结论不得写「已通过」。
