# Lane 7 · QA 验收报告（qa.md）

> 角色：独立验收 / RSI（不代表开发方立场）。更新时间：2026-12-22 Wave 5 收口（云端 E2E result.json 待回传）。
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
5. **Wave 5（本轮）**：独立质量审计 + ISSUES 归集 + layout 断言补强。
   - runner/源码一致性复核：探针 `__lab.chip`；SceneApp 转发 `setRotationDeg(deg)` 已落地；状态机按钮以 PHASE_ACTIONS 为准；严格按钮找不到即 fail。
   - 静态审计：Worker 降级链路、favicon、ERR_ABORTED 归类；runner 已把 pageErrors/requestFailed/badResponses 并入 verdict（L7-036）。
   - 新增 `layoutCheck`（区域不重叠/视口内/底色 alpha+blur/WCAG≥4.5/按钮不换行不溢出），入 `result.json.layout`；smoke 五课 + 1366×768 补测 + chipFlow 开始前各一次；失败截图 `layout-<label>-<vw>x<vh>.png`。
   - 补强测试：`tests/sim/uce.test.ts`（02 B/C/E VCE/VBE）、`tests/ui/report-map.test.ts`（报告字段映射全覆盖/无碰撞）。
   - ISSUES 归集 L7-033/034/035、T5-SIM-01、T5-SOP-01…10、L7-036/037；RSI 四件套与 CLOUD_VERIFY 同步；新增 `E2E_RESULT_RUBRIC.md` 判读对照表。
   - 第二批归集（Lane 3 T5-5/T5-9 + Lane 2 T5-4b）：T5-APP-01…09 已修待云验（并发重入/孤儿/取消持久化/监听退订/故障码/机位包围盒/曝光/资源并行）；T5-APP-10 观察、T5-APP-11 待产品确认、T5-SIM-04 08 积分微分口径对齐中、T5-SIM-05 类型 transient 待 tsc 0 错确认。
   - 第三批归集（Lane 4 T5-UI，本地 ui 46/46 pass、全仓 tsc exit 0，待云端 build 复验）：T5-UI-01/02/03/04/05/06/07 已修待云验（CMRR 分档、增益/阻抗判据、二极管 band、08 调零 <0.05V 与选学、09 反馈回填、数值解析归一、report-reader 类型错误关闭 T5-SIM-05）；T5-UI-08/09/10/11 待 Lane 2 回填/实物/云端截图走查；T5-SOP-04 静态谓词待 Lane 3 暴露 ctx 字段后挂接。
   - Wave 6 第 1 项（L7-038）：审计 1366×768 视口覆盖——原仅测 01；runner 扩到五课 layout-only，补按钮文本宽度遥测/nowrap 强制、guide 滚到底校验、读数卡行与 span 溢出校验、backdropFilter none 性能守卫、截图 60s/禁动画/隐光标。首轮云端实跑暴露 `context.setViewportSize` 非 Playwright API（TypeError 级联关闭上下文），已改 `page.setViewportSize` + finally 复位 + 失败隔离，`_mock-api-check.mjs` 静态校验 PASS；静态推算「旋转 180° 重对齐」按钮可能溢出，待云端截图/断言确认。
6. 本轮**本地未复跑**任何构建/浏览器；云端结论以 `cloud-runs/2026-12-22/` 真实日志为准。

## 2. 产出文件（绝对路径）

### QA 问题单与云端验证包
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\docs\deepseek\qa\ISSUES.md`（72 条）
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\docs\deepseek\qa\CLOUD_VERIFY.md`（云端执行总说明 + Wave 4 实跑结果 + 重跑清单）
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\docs\deepseek\qa\E2E_RESULT_RUBRIC.md`（result.json 判读对照表：smoke/chipFlow/uce/采集项/readyMs 口径）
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

## 3. 问题单统计（Wave 5 收口，共 72 条）

| 级别 | 数量 | 状态 | ID |
|---|---|---|---|
| P0 | 2 | open | L7-001、L7-002 |
| P0 修复中 | 1 | fixing | L7-033 |
| P0 已修（待云端复验） | 1 | fixed-pending-cloud | T5-APP-01 |
| P1 open（旧版基线待复验） | 8 | open | L7-005、L7-006、L7-007、L7-008、L7-009、L7-010、L7-011、T5-SIM-04 |
| P1 修复中（待云端复验） | 14 | fixing | L7-019、L7-020、L7-021、L7-022、L7-023、L7-027、L7-028、L7-029、L7-032、L7-034、L7-035、T5-SOP-03、T5-SOP-05、T5-SOP-07 |
| P1 已修（待云端复验） | 15 | fixed-pending-cloud | L7-030、L7-031、T5-SIM-01、L7-036、T5-APP-02、03、04、05、07、08、T5-UI-01、02、04、07、L7-038 |
| P1 待云端复验 | 1 | pending-cloud | L7-024 |
| P2 open（旧版基线/知悉/待回填） | 11 | open | L7-012、L7-013、L7-014、L7-015、L7-025、L7-037、T5-APP-11、T5-UI-08、09、11、T5-SOP-04 |
| P2 修复中（待云端复验） | 6 | fixing | T5-SOP-01、02、06、08、09、10 |
| P2 已修（待云端复验） | 5 | fixed-pending-cloud | T5-APP-06、T5-APP-09、T5-UI-03、05、06 |
| P2 待云端复验 | 2 | pending-cloud | L7-017、L7-026 |
| P3 open（观察项） | 2 | open | T5-APP-10、T5-UI-10 |
| verified | 4 | 已复核关闭 | L7-003、L7-004、L7-016、L7-018 |

### verified 结论（Wave 2，归档）
- **L7-003**：新版 09 报告频点统一 **800/900/950/1000/1050/1100/1200/1300 Hz**，与矩阵 §6.1 一致。
- **L7-004**：按 Wien 解析标称报 **994.7 Hz（R=16 kΩ、C=10 nF），并入 100 kΩ → 1071.3 Hz，并入 0.01 µF → 703.4 Hz**；旧 733.2/753.6/819.1/416.4/630.7 作废，仅历史对照；瞬态检测值仅供调试。
- **L7-016**：`lab.glb`（29,928,404 B，与源文件字节一致）+ `anchors.json`（13 锚点）落盘核验通过。
- **L7-018**：原 TS2554 构造签名问题已修复；当前 build 阻断见 L7-019。

## 4. Wave 4 云端复验结果（2026-12-22；Wave 5 口径）

> Wave 4 复验口径（Chief 回传）：`check` exit 0；sim **49/49**；props **missing=0 / extra=0**；ui **42/42**；`build` **exit 0（tsc 0 错）**。E2E preview 仍在云端后台跑，result.json 待回传；下列 L7-019/028/032 已随复验收口，L7-029/030/031 待 E2E 判定。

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

1. **L7-033（P0）**：HUD 叠层重叠、面板无底色、按钮换行；Lane 4 T5-8 重做深色玻璃面板/排版/2×2 按钮，Lane 3 T5-9 改挂载布局与读数卡对齐；Lane 7 T5-10 layout 断言已入 runner，待云端 E2E layout 全过。
2. **L7-034（P1）**：机位/曝光已由 T5-APP-07/08 修（Box3 setOverview + setViewOffset；曝光/hemi/key/fill），待云端复验；L7-035（P1）lab.glb 包体/首帧待 Lane 5 T5-2 跟踪。
3. **T5-APP-01…09**：Lane 3 芯片并发/孤儿/取消持久化/监听退订/故障码/机位曝光/资源并行已修，全部 fixed-pending-cloud，待云端 E2E + build 复验。**T5-UI-01…07**：Lane 4 数值判据/区间/解析/类型错误已修（本地 ui 46/46、tsc exit 0），待云端 build + ui 复验；T5-SIM-05 由 T5-UI-07 关闭。
3b. **T5-UI-08/09/11、T5-SOP-04**：02 四档黄金待 Lane 2 回填；09 静态六格待 B2 实物；02–09 报告框位对位待云端 E2E 截图走查；静态/接线谓词待 Lane 3 在 ctx 暴露 `afg.output/leads/psu.enabled/trainer.switches/chip.phase` 后 Lane 4 挂接。
3c. **L7-038（P1）**：1366×768 覆盖已由 runner 扩到五课 layout-only，按钮遥测/guide 滚到底/读数卡溢出断言已入 layoutCheck；首轮云端实跑暴露 `context.setViewportSize` 非 Playwright API（TypeError 级联关闭上下文），已改 `page.setViewportSize` + finally 复位 + 失败隔离，`_mock-api-check.mjs` 静态校验 PASS；面板 backdropFilter 必须 none（性能守卫），截图 60s/禁动画/隐光标。待云端 E2E 复跑复验；「旋转 180° 重对齐」静态推算可能溢出，以云端截图/断言为准，若 fail 转 Lane 4 调面板/字号/换行。
4. **D4/L7-029**：chipFlow 待云端 E2E 真实断言；v0.5 探针 chip/hudReadings/simOutput 与 SceneApp.setRotationDeg 转发钩子已落地，待 result.json 复验通过后关闭 L7-001。
5. **D2/L7-020**：Worker 模块加载/同步回退待 E2E 复验（sim 内核 49/49 已通过）。
5. **D9/L7-024**：旧数电板书待 Lane 5 Blender 放行后重渲替换；新工程成片已为模电主题。
6. **待联调/待真机**：芯片电气后果是否反映到仪表读数、真实芯片 GLB 丝印/缺口/1 脚圆点可读性、帧率手感、01/05/08/09 逐课板书截图，需云端 E2E 或有头会话复核。
7. **口径待对齐**：L7-002 台面状态持久化覆盖范围；T5-SOP-01…10 数值判据/谓词/黄金文案/局限披露随 Lane 4/Lane 2 落地后云端复核。

## 8. 跨 lane 需求（请 Chief 协调）

- **Lane 3 app**：**T5-9 改挂载布局、读数卡与面板同宽对齐（L7-033）**；初始机位/曝光完整工位入画、setViewOffset/lookAt、查过曝（L7-034）；L7-020 模块 Worker/同步回退；L7-021 解码器/容错；L7-022 装配编排；**L7-029 ready 在加载完成后置 true、`__lab` 探针与 `app.setRotationDeg` 钩子、chipStatus**；L7-031 favicon 404 已修待复验。
- **Lane 2 sim**：props 节点口径/白名单（L7-032 已收口待云验）；跟踪 L7-025 极限环≈648Hz 模型局限；落 02 UCE 断言（L7-027）；T5-SIM-01 无表笔照常求解待云验；承接 T5-SOP-03/04/05/06/08/09/10 数值判据与谓词校验。
- **Lane 4 ui**：**T5-8 重做 `.lab-ui-root` 深色玻璃面板/排版/2×2 按钮（L7-033）**；02 口径同步到引导/记录表（L7-027）；承接 T5-SOP-01/02/07/08/09 黄金文案与局限披露；09 报告页频点/数值真机复核；记录表单一实现与持久化键核对（L7-007）。
- **Lane 1 sop**：矩阵 §5.1 芯片 C1–C8、§6.1 09 口径已与 qa e2e 规格映射；02 UCE 判据订正后同步 e2e。
- **Lane 5 scene**：放行后重渲 L7-024 数电板书；评估 29.9MB GLB 压缩/预取（L7-026）；补逐课板书截图。
- **Lane 6 props**：props.json `kits[].components` 补齐（L7-032）；trainer/afg GLB 压缩格式与可加载性核对（L7-021）；09 并入件端口 ID 对齐（L7-009）。
