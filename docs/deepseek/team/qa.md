# Lane 7 · QA 验收报告（qa.md）

> 角色：独立验收 / RSI（不代表开发方立场）。更新时间：2026-12-22 Wave 4 收口。
> 验收总口径：**真实大学实验课课前云端预习模拟**——学生能独立照标准流程完成、操作与线下实验室一致；原理/接线/仪器设置/读数判断/故障处理正确；每步可发现、有反馈、可恢复。不是游戏化通关。
> 资源边界：本地 Windows 只写文档/脚本；禁用 Blender、Playwright/Edge/Chrome、E2E、截图、npm/tsc/vite/build/dev/preview；重验证在云主机由 MainAgent 打包执行。未在云端真实跑过的结论一律标「待云端验证」，不编造通过。

## 1. 本轮做了什么

1. **Wave 1（归档）**：学生视角审计旧版 `apps/lab3d`、`apps/lab2d`，出首批分级问题单；建立 RSI 四件套；搭建并真实运行基线脚本；预留芯片 E2E 规格。
2. **Wave 2（归档）**：对新应用 `apps/lab-next` 独立复验——sim 35/35、ui 36/36、build tsc 阻断、dev 探针 partial；逐条收口旧问题单；核对六张场景渲染图；新发现 L7-019…026。
3. **Wave 3（归档）**：收口云端验证包与测试工程——`CLOUD_VERIFY.md`、跨平台 ui runner、可执行 E2E runner 与规格；ISSUES/RSI/qa 同步。
4. **Wave 4（本轮）**：云端实跑结果收口。
   - 修 `run-e2e.mjs`：repoRoot 四级；轮询 `ready===true` 且 `labLoaded!==false`；CHIP-01…12 按真实状态机点击提示条按钮（严格匹配，找不到即记失败并写明期望文案/当前按钮列表）；探针 `__lab.chip` 阶段/状态/旋转角/故障码断言；反插/偏位经 `__lab.app.setRotationDeg`（SceneApp 转发钩子；缺失直接 fail，不回写快照 rotationDeg），轮询 rotationDeg 到位再入座；02 UCE 轮询 simOutput 非空、取 `nodeVoltages.B/C/E`（兼容 KIT.*）缺键 fail；ERR_ABORTED 导航取消归类；断言失败入 `result.json`。
   - `CLOUD_VERIFY.md` 校正：云端通过/失败项、15 条 tsc 错误清单、v0.5 探针契约与 Playwright 1.66/chromium 准备、修复后重跑清单（§4.8）。
   - ISSUES 新增 L7-028…032；更新 L7-019 与相关条目云端证据；L7-031 favicon 404 已修待复验；RSI 四件套同步。
   - T4-3b 复核修正：clamp() 直达 aligning（CHIP-03 不再点「对准芯座」）；拔出后为 tray 态（无「从托盘取芯片」按钮，仅 empty 态有）；「更换芯片」仅 seated 态；loose 态只有重新压紧/拔出芯片。
5. 本轮**本地未复跑**任何构建/浏览器；云端结论以 `cloud-runs/2026-12-22/` 真实日志为准。

## 2. 产出文件（绝对路径）

### QA 问题单与云端验证包
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\docs\deepseek\qa\ISSUES.md`（32 条）
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\docs\deepseek\qa\CLOUD_VERIFY.md`（云端执行总说明 + Wave 4 实跑结果 + 重跑清单）
- 归档走查证据：`docs/deepseek/qa/walkthrough/`；归档基线：`docs/deepseek/qa/baseline/`

### 测试工程（云端可执行）
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\tests\ui\run-tests.mjs`（跨平台 ui runner，等价原 `run-tests.ps1`）
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\tests\e2e\run-e2e.mjs`（smoke + 02 UCE + CHIP-01…12 断言）
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\tests\e2e\chip-flow.e2e.spec.md`（SMOKE-01…05、CHIP-01…12、02 UCE、矩阵 C1–C8）
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\tests\e2e\README.md`

### RSI 四件套
- `docs/deepseek/RSI/PLAYBOOK.md`、`STATE.json`、`QUEUE.md`、`LOG.md`

### Wave 1 基线脚本（保留，云端可复跑）
- `tools/qa/check-resources.mjs`、`check-old-untouched.mjs`、`probe-lab-next.mjs`、`perf-baseline.mjs`、`run-baseline.ps1`、`e2e-driver/walkthrough.mjs`、`e2e-driver/probe.mjs`

## 3. 问题单统计（Wave 4 收口，共 32 条）

| 级别 | 数量 | 状态 | ID |
|---|---|---|---|
| P0 | 2 | open | L7-001、L7-002 |
| P1 open（旧版基线待复验） | 7 | open | L7-005、L7-006、L7-007、L7-008、L7-009、L7-010、L7-011 |
| P1 修复中（待云端复验） | 9 | fixing | L7-019、L7-020、L7-021、L7-022、L7-023、L7-027、L7-028、L7-029、L7-032 |
| P1 已修（待云端复验） | 2 | fixed-pending-cloud | L7-030、L7-031 |
| P1 待云端复验 | 1 | pending-cloud | L7-024 |
| P2 open（旧版基线/知悉） | 5 | open | L7-012、L7-013、L7-014、L7-015、L7-025 |
| P2 待云端复验 | 2 | pending-cloud | L7-017、L7-026 |
| verified | 4 | 已复核关闭 | L7-003、L7-004、L7-016、L7-018 |

### verified 结论（Wave 2，归档）
- **L7-003**：新版 09 报告频点统一 **800/900/950/1000/1050/1100/1200/1300 Hz**，与矩阵 §6.1 一致。
- **L7-004**：按 Wien 解析标称报 **994.7 Hz（R=16 kΩ、C=10 nF），并入 100 kΩ → 1071.3 Hz，并入 0.01 µF → 703.4 Hz**；旧 733.2/753.6/819.1/416.4/630.7 作废，仅历史对照；瞬态检测值仅供调试。
- **L7-016**：`lab.glb`（29,928,404 B，与源文件字节一致）+ `anchors.json`（13 锚点）落盘核验通过。
- **L7-018**：原 TS2554 构造签名问题已修复；当前 build 阻断见 L7-019。

## 4. Wave 4 云端实跑结果（2026-12-22，clone `deepseek/lab-rewrite@cacd74c`）

### 通过
| 项 | 云端结果 | 备注 |
|---|---|---|
| 依赖安装 | `npm ci` 根 + lab-next 成功 | 单并发 |
| 旧版回归 | `npm run check:analog` **exit 0 全绿** | 01/02/05/08/09；09 对外报 Wien 标称 |
| sim 测试 | **49/49 pass**（以 49 为准） | 故障码 seated/reversed/misaligned/loose/missing 带电气后果；02 UCE 断言内核随 sim 复跑 |
| props 校验 | exit 0，**missing=0** | extra-in-sim 与 components 缺口见 L7-032 |
| E2E smoke | 五课直达 **5/5** 标题正确，readyMs 3660–4660ms，**pageErrors=0、badResponses=0**，18 张截图 | 仅证明直达与首屏可用；芯片流程未通过 |

### 失败 / 未验证（待修复重跑）
| ID | 问题 | 云端证据 | 归属 |
|---|---|---|---|
| L7-019 | `npm run build` **exit 2，tsc 15 错误**（Lane 2 14 + Lane 3 1）；dist 未产出 | 云端 build.log；SceneApp GLTF 类型；kernel DeviceModel.n；network 节点 a/b、string\|undefined；solve phase/Float64Array | 2 sim · 3 app |
| L7-028 | ui **40/42**：01 键映射非法（引用 28≠格数 32）；草稿反向映射缺 `fwd_13` | 云端 ui-tests.log | 4 ui |
| L7-029 | CHIP-01…12 仅 12 次快照、停在 lab.glb 加载；hint 托盘、按钮仅查看；ready 过早；旧快照未暴露 `app/hudReadings`，uceCheck 恒 pending。v0.5 探针/钩子已由 Lane 3 交付，待重跑复验 | 云端 result.json 与 chipFlow 快照；CONTRACT §6.5.6 | 3 app · 7 qa |
| L7-030 | `run-e2e.mjs` repoRoot 少一级；**仓库内已改四级**，待云端复验 | 本 runner | 7 qa |
| L7-031 | 控制台 1 条 404（疑似 favicon）；**Lane 3 已在 index.html 加 `<link rel="icon" href="data:,">` 消除**，待云端复验 404=0 | 云端 console；`apps/lab-next/index.html` | 3 app · 7 qa |
| L7-032 | validate-props：08 extra-in-sim 24 节点 + 五课 `kits[].components` 缺口 | 云端 validate-props.log | 2 sim · 6 props |

> 预期（不计失败）：`lab.glb net::ERR_ABORTED` ×2 为切课卸载取消 fetch；runner 已分类，其它 requestFailed 必须失败。

## 5. 交给 MainAgent 的待验命令清单（云端，单并发）

完整打包/排除/回传说明见 `CLOUD_VERIFY.md` §2、§4.8。云主机：2 核 4G Linux、Node 22、Python 3.12、Playwright 1.66、chromium。

```bash
# 0) 环境核对 + Playwright 驱动（不下载浏览器，用系统 chromium）
node -v && npm -v
cd apps/lab-next && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install --no-save playwright-core@1.66.0 && cd ../..
export PLAYWRIGHT_CHROMIUM_PATH=/usr/local/bin/chromium   # 或 PLAYWRIGHT_BROWSERS_PATH 软链，见 §4.7

# 1) 安装依赖（根 + lab-next）
npm ci
cd apps/lab-next && npm ci && cd ../..

# 2) 旧版回归（期望全绿）
npm run check:analog

# 3) sim 测试 + props ID 校验（期望 49+ 全 pass；missing=0、extra-in-sim=0、components 无缺口或白名单）
node apps/lab-next/tests/sim/build.mjs
node --test apps/lab-next/tests/sim/dist/*.test.js
node apps/lab-next/tests/sim/build-validate.mjs
node apps/lab-next/tests/sim/dist/validate-props.mjs

# 4) ui 测试（期望 42/42）
node apps/lab-next/tests/ui/run-tests.mjs

# 5) 应用构建（期望 exit 0，tsc 0 错误，dist 产出）
cd apps/lab-next && npm run build

# 6) E2E（dist 已建用 preview）：smoke 5/5、chipFlow 12/12 断言、uce pass、badResponses=0、404=0、pageErrors=0
node apps/lab-next/tests/e2e/run-e2e.mjs --server preview
```

**待验项映射**：
- V1 构建 tsc 0 错误 + dist → L7-019
- V2 sim 49+ 全 pass + 02 UCE 真机读数（nodeVoltages B/C/E） → L7-001、L7-027
- V3 ui 42/42 → L7-007、L7-008、L7-028
- V4 芯片 CHIP-01…12 E2E 断言通过 → L7-001、L7-029
- V5 五课直达 + ready 加载完成后置 true + 持久态 → L7-017、L7-026、L7-029
- V6 加载容错（Worker 回退/解码器/chips 不阻塞）→ L7-020、L7-021、L7-022
- V7 props extra/components 收口、404=0（L7-031 已修待复验）、截图与错误汇总 → L7-032、L7-031

**回传目录**：`docs/deepseek/qa/cloud-runs/<YYYY-MM-DD>/`（result.json、shots/、server.log、sim/ui-tests.log、build.log、validate-props.log）。

## 6. 归档基线（Wave 2 本地记录，已被云端结果取代）

| 检查 | 命令 | 归档结果 | 摘要 |
|---|---|---|---|
| sim 测试 | `node --test …/sim/dist/*.test.js` | 35/35 通过 | 用例口径已由云端对齐为 49；归档仅历史对照 |
| ui 测试 | `run-tests.ps1` | 36/36 通过 | 云端现状 40/42（L7-028） |
| 新应用构建 | `npm run build` | 失败（归档） | Wave 2 记 TS2564/TS2345，已被云端 15 个新 tsc 错误取代（L7-019） |
| dev 探针 | `probe.mjs` | partial（归档） | 直达成功、lab.glb 200；chips 未装配、Worker SyntaxError、trainer/afg 降级 |
| 旧版回归 | `npm run check:analog` | 通过（归档） | 01/02/05/08/09 全绿；旧目录零改动 |

## 7. 阻塞与未完成项

1. **D1/L7-019**：build exit 2，tsc 15 错误，dist 未产出，云端打包与真机走查受阻（修复中）。
2. **D4/L7-022 + L7-029**：芯片控制器未取得、chipFlow 停在加载，查看/夹持/入座/拔出不可达，L7-001 无法复验关闭；ready 过早、读数钩子未暴露（v0.5 探针/钩子已交付，待云端复验）。
3. **L7-028**：ui 01 键映射与草稿反向映射两例 fail，阻断 ui 全绿（Lane 4 修）。
4. **D2/L7-020**：Worker 模块加载/同步回退待 build 与 E2E 复验（sim 内核 49/49 已通过）。
5. **D9/L7-024**：旧数电板书待 Lane 5 Blender 放行后重渲替换；新工程成片已为模电主题。
6. **待联调/待真机**：芯片电气后果是否反映到仪表读数、真实芯片 GLB 丝印/缺口/1 脚圆点可读性、帧率手感、01/05/08/09 逐课板书截图，需云端 E2E 或有头会话复核。
7. **口径待对齐**：L7-002 台面状态持久化覆盖范围；props extra-in-sim 节点与 components 缺口是否给白名单（L7-032）。

## 8. 跨 lane 需求（请 Chief 协调）

- **Lane 3 app**：修 L7-019 SceneApp GLTF 类型；L7-020 模块 Worker/同步回退；L7-021 解码器/容错；L7-022 装配编排；L7-023 提示条状态机与入口；**L7-029 ready 在加载完成后置 true、`__lab` 暴露 hudReadings/simOutput/chip 探针（seatId/chipId/phase/state/rotationDeg/held）与 `app.setRotationDeg` 钩子、chipStatus**；L7-031 favicon 404 已修待复验。
- **Lane 2 sim**：清 kernel/network/solve 14 个严格类型（L7-019）；props 节点口径/白名单（L7-032）；跟踪 L7-025 极限环≈648Hz 模型局限；落 02 UCE 断言（L7-027）。
- **Lane 4 ui**：修 L7-028 01 键映射与草稿反向映射；02 口径同步到引导/记录表（L7-027）；09 报告页频点/数值真机复核；记录表单一实现与持久化键核对（L7-007）。
- **Lane 1 sop**：矩阵 §5.1 芯片 C1–C8、§6.1 09 口径已与 qa e2e 规格映射；02 UCE 判据订正后同步 e2e。
- **Lane 5 scene**：放行后重渲 L7-024 数电板书；评估 29.9MB GLB 压缩/预取（L7-026）；补逐课板书截图。
- **Lane 6 props**：props.json `kits[].components` 补齐（L7-032）；trainer/afg GLB 压缩格式与可加载性核对（L7-021）；09 并入件端口 ID 对齐（L7-009）。
