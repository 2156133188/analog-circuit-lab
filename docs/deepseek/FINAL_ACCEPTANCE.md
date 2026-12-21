# FINAL_ACCEPTANCE · 最终验收清单（Lane 1 sop）

> 适用范围：模拟电子技术实验室重写版 `apps/lab-next`（五课：01 常用电子仪器、02 单级共射放大、05 差分放大、08 运放线性应用、09 RC 正弦波振荡）。
> 分支：`deepseek/lab-rewrite`；Wave 5 `a0f4632`（文档快照 `6e7dbe3`）；Wave 6 修复 `1ce984f`（暂停软件渲染/runner 修复）、`7e85ba5`（斜前方机位）及 E2E 收口二 `56e366e`（含 `d9126b6` 1366×768 hotfix、PSU 引线/自动演示上电、08 芯座状态修复）；最终验收通过（见 `team/FINAL_ACCEPTANCE.md`）。
> 验收纪律：未在云端真实日志/截图中看到的项一律标「待云端结果回填」，不记「已通过」；E2E 以 `docs/deepseek/qa/cloud-runs/<YYYY-MM-DD>/result.json` 为准，判读口径见 `qa/E2E_RESULT_RUBRIC.md`。
> 最终验收已完成并回填；云端证据见 `qa/cloud-runs/2026-12-22/`，定稿报告见 `team/FINAL_ACCEPTANCE.md`。

## ① 交付物清单

| 类别 | 路径 | 说明 | 状态 |
|---|---|---|---|
| 新应用源码 | `apps/lab-next/src/` | 课程定义、仿真求解、3D 交互、UI 壳与报告/评分 | 已提交（`a0f4632` + Wave 6 收尾提交） |
| 静态资源 | `apps/lab-next/public/assets/lab/` | 工位场景 `lab.glb`（19,889,424 B ≈ 19.89 MB）、`anchors.json`（13 锚点）、场景纹理 | 已提交 |
| 器材/套件/芯片模型 | `apps/lab-next/public/assets/props/`、`instruments/`、`kits/`、`chips/`、`trays/`、`tools/`、`discrete/` | 实训板、五仪器、套件、µA741、夹具/托盘；散件 E 批次见 §⑤ | 已提交；E 散件已接入 `props.json` discrete 分区与消费链路（默认隐藏，按需 `showDiscrete`），待云端复验 |
| 课程讲义/报告字段 | `apps/lab-next/public/assets/docs/{01,02,05,08,09}/` | 电子讲义与报告字段映射（Lane 4） | 已提交 |
| 工程配置 | `apps/lab-next/package.json`、`vite.config.ts`、`tsconfig.json`、`index.html` | Vite 5 + TypeScript 5.6；`base: './'`；dev 端口 5193 | 已提交 |
| 测试与 QA 脚本 | `apps/lab-next/tests/`（sim/ui/e2e）、`tools/` | sim 断言、ui 课程规格/评分回归、E2E runner（含 layoutCheck 11 轮 + 渲染暂停）、mock API 校验、`preview-lab-next.ps1/.sh`、`check-lab-next.ps1` | 已提交 |
| 文档 | `docs/deepseek/`（sop/qa/team/RSI） | 五课 SOP、审计、验收矩阵、问题单、团队进度 | 已提交 |
| 旧版归档（只读对照） | `apps/lab3d/`、`apps/lab2d/`、`model-source/`、`docs/` | 不随新应用改动；供旧版基线对照 | 只读 |

> 排除项：`**/node_modules/`、`apps/lab-next/dist/`（可由 `npm run build` 重建）、本地 Blender 工程与渲染大图、`.git/`。

## ② 自动化门禁矩阵

> 命令在仓库根或 `apps/lab-next` 下按顺序单并发执行；「云端实跑结果」列以 Chief 回传的云端日志为准，未回传前保持「待回填」。

| # | 门禁 | 命令 | 期望 | 云端实跑 / 本地结果（Wave 6 收尾） | 证据/备注 |
|---|---|---|---|---|---|
| G1 | 旧版回归 | `npm run check:analog` | 01/02/05/08/09 全绿；09 对外报 Wien 标称 994.7/1071.3/703.4 Hz，不用旧 733.x 检测值判分 | **exit 0（云端最终轮 @56e366e 实跑）** | `qa/cloud-runs/2026-12-22/check-analog.log` |
| G2 | sim 测试 | `node apps/lab-next/tests/sim/build.mjs` → `node --test apps/lab-next/tests/sim/dist/*.test.js` | 全 pass；含 02 UCE/四档增益、09 标称频率/静态六格门、芯片故障码 | **云端 69/69 pass（最终轮）** | `sim-tests.log`；新增 `auto-power.test.ts` 2 条覆盖 PSU 引线上电与 08 芯座状态 |
| G3 | props ID 校验 | `node apps/lab-next/tests/sim/build-validate.mjs` → `node apps/lab-next/tests/sim/dist/validate-props.mjs`；`node art/props/tools/validate_props_wave5.mjs` | missing=0、extra-in-sim=0、五课 `kits[].components` 无缺口（或有白名单）；D14+E4 回归 PASS | **云端 missing=0 / extra=0（最终轮）；validate_props_wave5 18/18 PASS** | `validate-props.log` |
| G4 | ui 测试 | `node apps/lab-next/tests/ui/run-tests.mjs` | 五课 CourseSpec、评分、草稿往返全 pass | **云端 49/49 pass（最终轮）** | `ui-tests.log` |
| G5 | 新应用构建 | `cd apps/lab-next && npm run build` | `tsc --noEmit` 0 错误 → `vite build` 产出 `dist/` | **云端 exit 0（最终轮）**：index 6.03KB、CSS 7.94KB、JS 820.68KB（gzip 231.25KB） | `build.log` |
| G6 | E2E smoke（五课直达） | `node apps/lab-next/tests/e2e/run-e2e.mjs --server preview` | `summary.smokeTotal=5`、`smokeFailed=0`；五课标题正确、ready 在加载完成后置 true、无超时 | **通过：smoke 5/5，failures=0（云端 `result.json` `ok=true`）** | `qa/cloud-runs/2026-12-22/result.json`、`shots/course-0*.png` |
| G7 | E2E chipFlow（芯片 12 步 + 恢复 + 持久化） | 同上 runner | `chipFailed=0`；阶段/状态/旋转角/故障码断言通过 | **通过：chipSteps 15 / chipFailed 0**（CHIP-01…12 + persist-08） | `result.json`、`shots/chip-*.png` |
| G8 | E2E layout（布局/可读性 **11 轮**） | 同上 runner | `summary.layoutTotal=11`、`layoutFailed=0`；不重叠/视口内/实底 alpha≥0.85/WCAG≥4.5/按钮不换行不溢出/guide 可滚到底/读数卡行不溢出 | **通过：layout 11/11**；1366×768 hotfix 后 08 课程六行读数卡与提示条不相交 | `result.json`；复核截图 `shots/course-02-uce.png` 等 |
| G9 | E2E 02 UCE 真值判定 | 同上 runner | `summary.uce=pass`；VCE=C−E ∈ [5.5,6.5] V、VBE=B−E ∈ [0.55,0.75] V；缺键/缺读数 fail | **通过：B=2.468/C=8.089/E=1.807 → VCE=6.282、VBE=0.661，powered=true**；三模式按钮/自动演示 step2 通电断言全过 | `result.json` uceCheck、`shots/course-02-uce.png` |
| G10 | 控制台/网络采集 | 同上 runner | `pageErrors=0`、`requestFailed=0`、`badResponses=0`（404=0） | **通过：pageErrors=0 / requestFailed=0 / badResponses=0** | `result.json` |

> 说明：G1–G5 含本地串行实跑（Wave 6 收尾：tsc 0、ui 49/49、sim 67/67、build-validate 0/0、validate_props_wave5 18/18）；云端在 `6e7dbe3` 已过 check/sim 65/ui 46/props 0-0/build。G6–G10 依赖云端后台 E2E，`result.json` 回传后逐项比对 rubric 并回填本表，未回传前不得在对外结论中写「E2E 通过」。

## ③ 人工验收脚本（用户视角逐步操作）

> 前提：浏览器支持 WebGL 2；推荐分辨率 1600×1000（1366×768 为补测视口）。首次进入需等待 `lab.glb` 与器材 GLB 加载完成（画面稳定、`window.__lab.ready === true`）后再操作。

### A. 封面与选课

| 步 | 操作 | 期望看到什么 | 已知限制 |
|---|---|---|---|
| A1 | 打开本地预览/在线预览首页 | 封面可见，五课入口（01/02/05/08/09）排列整齐；无叠层遮挡、无按钮换行溢出 | 布局可读性以 G8 layout 断言为准；1366×768 待云端截图复核 |
| A2 | 任选一课进入 | 3D 工位完整入画：实训板、信号源、示波器、万用表、毫伏表、电源轨可见；初始机位不裁到底边、不过曝 | 机位/曝光修复见 T5-APP-07/08；真机手感待有头/E2E 走查 |
| A3 | 从切课/返回封面再进本课 | 台面状态按持久化口径保留；报告草稿可读 | 切课持久化范围见 §⑤（T5-APP-11，known behavior 待产品确认） |

### B. 引导面板与测量（以 02 为例，其余课按 SOP 阶段）

| 步 | 操作 | 期望看到什么 | 已知限制 |
|---|---|---|---|
| B1 | 阅读引导步骤（标题/目的/现象/提示） | 步骤文案与 SOP 一致；读数判断给出区间与参考值；无旧取整量级文案 | 文案残留见 T5-SOP-07；以云端 E2E 文案走查为准 |
| B2 | 按引导接 ±12 V 与公共地、关信号源输出，万用表测 B/C/E 对地 | 静态判据成立：VCE=C−E ∈ [5.5,6.5] V、VBE=B−E ∈ [0.55,0.75] V；读数有限、不顶轨 | 静态/接线谓词已挂 `ctx.lab` 快照（T5-SOP-04：psu/afg/leads/trainer/chip），待云端复验 |
| B3 | 接入信号源与双通道示波器，按档位输入测 Ui/Uo | 两路同频、输出反相；增益可核算；波形不失真削顶 | Ri/Ro/RC–RL 四档增益（rel 0.15）已回填（T5-UI-08），待云端复验 |
| B4 | 填写报告各栏并提交评分 | 数值格按容差判分、文本格判非空；达标比例 ≥70% 判通过；失分项可回看 | 09 静态六格已回填 VBE/不顶轨门（T5-UI-09）；报告框位对位待 T5-UI-11 云端截图逐课核对 |

### C. 芯片装配（08，12 步 + 恢复）

| 步 | 操作 | 期望看到什么 | 已知限制 |
|---|---|---|---|
| C1 | 云端 E2E `result.json` 回传并逐项比对 | rubric §1–§5：smoke 5/5、chipFlow 15/15、layout 11/11、uce pass、pageErrors/requestFailed/badResponses=0 | `docs/deepseek/qa/cloud-runs/2026-12-22/result.json` | **已回填·通过（ok=true, failures=0）** |
| C2 | 五课直达 + 芯片流程 + 02 UCE + layout 截图归档 | 21 张最终截图在 `cloud-runs/2026-12-22/shots/`；已人工复核 course-01/course-02-uce/chip-01-inspect/chip-07-reversed | 同上 | **已归档·通过** |
| C3 | 构建产物核对 | `npm run build` exit 0（tsc 0 错）、`base: "./"` | `apps/lab-next/dist/`；`build.log` | **通过（云端最终轮 exit 0）** |
| C4 | 旧版回归不被破坏 | `npm run check:analog` exit 0；旧 733.x 未进判分 | `check-analog.log` | **通过** |
| C5 | 未决项口径复核 | §⑤ 各项在 ISSUES/SOP/矩阵一致；B2 不编造数值 | `qa/ISSUES.md`、`sop/` | **已核对** |
| C6 | 回滚方式 | 交付仅位于 `apps/lab-next/`、`docs/deepseek/` 与测试/工具脚本；回滚切回 `a0f4632` 或本提交前基线即可 | 分支 `deepseek/lab-rewrite`；提交 `56e366e` | **已核对** |

### D. 切课与返回封面

| 步 | 操作 | 期望看到什么 | 已知限制 |
|---|---|---|---|
| D1 | 实验 08 完成后切到 01/09 | 新课场景与引导正确加载；不串课标题；无残留旧芯片状态 | 切课持久化边界待产品确认 |
| D2 | 返回封面 | 封面可再进入任意课；刷新后报告草稿按 localStorage 保留 | 台面导线/档位/开关/芯片持久化覆盖范围随 L7-002 复核 |

## ④ 五课 SOP 判据与参考值一览

> 本节只列口径入口与引用位置；具体数值、区间、容差以各课 SOP 参数表与 `ACCEPTANCE-matrix.md §1.1` 为准，不在此重复抄录。

| 课 | SOP 文件 | 判据/参考值入口 | 备注 |
|---|---|---|---|
| 01 | `sop/01-常用电子仪器.md` | 四频点 100/1000/10000/50000 Hz 信号表；二极管正向 0.4–0.9 V（黄金 0.652 V）、反向 OL；VT1 浮置样管仅极性演示，放大特性未建模 | 器件格定性判据状态见 T5-SOP-01/02 |
| 02 | `sop/02-单级共射放大.md` | 静态 VCE=C−E ∈ [5.5,6.5] V、VBE=B−E ∈ [0.55,0.75] V；|Av|≈20.45 rel 0.15、Ri≈7.48 kΩ rel 0.20、Ro≈2.37 kΩ rel 0.20（模型估算口径） | 失真方向：饱和→底部/负半周削平，截止→顶部/正半周削平 |
| 05 | `sop/05-差分放大.md` | 差模 Uo1 1.2658/Uo2 1.2435 Vpp；尾电阻 Ad≈25.32/Ac≈0.4099 rel 0.15、CMRR 30–40 dB（模型 35.8）；恒流源 Ad≈26.18/Ac≈0.0022 rel 0.15、CMRR 75–87 dB（模型 81.4，参考 81.2 在区间内） | 静态六点实物目标值待 B2 标定（见 §⑤） |
| 08 | `sop/08-运放线性应用.md` | 四增益 −1.988/2.210/−2.976/−0.988（±0.08）；积分/微分方向门 >0.0005 Vpp（当前模型积分 ≈1.7407、微分 ≈0.6916 Vpp，RC 未标定，不按绝对幅值判分）；调零 <0.05 V（黄金 0.0111 V 仅参考） | 旧归档 0.0091/0.0692 Vpp 不作当前黄金；待 RC 标定回填 |
| 09 | `sop/09-RC振荡.md` | Wien 标称 f0=994.7 Hz（±5% 或 ±35 Hz）；并 100k→1071.3 Hz、并 0.01µF→703.4 Hz；闭环 Uo≈8.660 Vpp、AuF≈5.49、F≈0.167（误差 <0.001）、AuF·F≈0.92，均 rel 0.15 | 648 Hz 极限环仅模型局限披露，不进判分；反馈实物节点待 B2 |

> 评分语义（`course/index.ts` / `_helpers.ts`）：`num()` 格按相对/绝对容差判分；`text()` 格仅判非空；`fixed()` 不可填；报告达标比例 ≥70% 判通过。

## ⑤ 已知限制与未关闭项

> 编号对应 `docs/deepseek/qa/ISSUES.md`；以下项不阻断本轮交付打包，但上线前需在结论中注明并跟踪。

### 5.1 B2 三项：实物参数待实测/待器件标定（源码无依据，不编造数值）

| 项 | 现状 | 后续获取路径 | 关联 ISSUES |
|---|---|---|---|
| 05 实物 RB1/RB2 静态目标值 | 源码仅模型静态输出，无实物 10k 分压重建参数；SOP 静态六点为 sim 简化偏置模型参考 | 板卡丝印核对 → 实物万用表测量静态对地电位 → 器件 BOM/标称值标定后回填目标电压与对称性判据 | T5-SOP-06、T5-SOP-10、L7-009 |
| 08 复位开关 K1/K2 ↔ 反馈电容 C1/C2 映射 | 源码仅有端口/开关/电容编号，无开关—电容一一对应；积分 RC 未按板上 Rin/反馈电容标定 | 对照实物板丝印与接线图确认 K1/K2 各短接哪只电容；标定 Rin/反馈电容后回填积分/微分参考值与回零判据 | T5-SOP-08、T5-SIM-04、E-05 |
| 09 反馈支路实物节点 | 公式 `F=RE1/(RE1+RF+RP)` 已定（模型 RE1=1.2k、RF=1k、RP=5k）；实物端子串接顺序无源码依据 | 实物板核对反馈支路端子编号与串接顺序；定稿前 SOP 不写死节点映射 | T5-SOP-09/10、F-04 |

### 5.2 其他未关闭/跟踪项

- **T5-APP-11（P2，open/待产品确认）**：`enterCourse` 不重置 chips 运行时 held；`chipStates` 全局共享 UQ，切课保留入座状态。Chief 决定保持现状持久化，不擅改；与 L7-002 持久化覆盖范围一并复核。
- **discrete 散件按需加载（E 批次 4 组）**：已接入 `props.json` 顶层 `discrete` 分区 + `propsStage.ts`/`manifest.ts` 解析 + `SceneApp.mountDiscrete()`（默认 `visibleByDefault:false`，`__lab.app.showDiscrete(id)/hideDiscrete(id)`，探针 `__lab.discrete`）；台面左前空位锚点（Z-up：[5.34,4.34,0.7875] / [5.46,4.34,0.7875] / [5.34,4.42,0.7875] / [5.46,4.42,0.7875]）；单件失败记 `failedAssets` 不阻塞 ready；课程消费与散件插入定位（`INSERT_POINT/TIP_INSERT_POINT`）待后续产品确认。
- **1080p 成片沿用 Wave 4**：`render_fp_main.png` 黑板/投影仍为数字逻辑内容（L7-024），待 Lane 5 放行 Blender 重渲替换；其余三张新机位成片已核验为模电主题。
- **08 积分 RC 未标定（跟踪项）**：斜坡幅值为模型近似，积分/微分当前仅方向门判分；待设备模型按实物 RC 标定后回填新参考值并收紧容差（sim.md §3.2-7）。
- **09 648 Hz 极限环（模型局限）**：简化 BJT 模型全闭环极限环 ≈648 Hz；对外报值以 Wien 标称 994.7 Hz 为准，极限环仅披露、不进判分，待 rbe/密勒/级间相移模型迭代复测（L7-025）。
- **待回填判据/框位**：T5-UI-08（02 RC/RL 四档增益 rel 0.15）、T5-UI-09（09 静态六格 VBE/不顶轨门）、T5-SOP-04（静态/接线谓词挂 `ctx.lab`）已于 Wave 6 本地回填并过单测，状态 fixed-pending-cloud 待云端复验；T5-UI-11（02–09 报告框位对位）待 E2E 截图走查。
- **性能跟踪（L7-035）**：`lab.glb` 19.89MB（−39.6%）；Wave 6 查明云端 swiftshader 整帧渲染循环占满 GPU 进程导致截图等字体超时/道具 GLB 解码争用降级 6 项：已加 `setRenderPaused()/renderOnce()`（E2E ready 后暂停渲染、截图前手动渲染一帧）、`loadGltf` 超时 9s→30s、HUD 面板去 `backdrop-filter`；云端实测 `?lab=01` 就绪 141s→67s、`failedAssets=[]`、1600×1000 截图 16.8s / 1366×768 12.9s；首张新截图发现初始机位被 `bench.seat` 凳子遮挡，已改斜前方 `pos=(ref.x+0.62, target.y+0.78, ref.z-1.40)` / `target=(ref.x+0.02, ref.y+0.08, ref.z)`（偏移 0.62–0.75 可调），待云端新 `shots/course-01.png` 复核。
- **观察项（不阻断）**：T5-APP-10（shell/uiController 单例 bus 订阅无 dispose，当前不重复触发，跟踪是否累积）；T5-UI-10（08 nulling 草稿键不在报告表，谓词走 state 兜底 <0.05 V，跟踪稳定性）。

## ⑥ 上线前检查清单

| # | 检查项 | 判定依据 | 回填位置/路径 | 状态 |
|---|---|---|---|---|
| C1 | 云端 E2E `result.json` 回传并逐项比对 | rubric §1–§5：smoke 5/5、chipFlow 15/15、layout 11/11、uce pass、pageErrors/requestFailed/badResponses=0 | `docs/deepseek/qa/cloud-runs/2026-12-22/result.json` | **已回填·通过（ok=true, failures=0）** |
| C2 | 五课直达 + 芯片流程 + 02 UCE + layout 截图归档 | 21 张最终截图在 `cloud-runs/2026-12-22/shots/`；已人工复核 course-01/course-02-uce/chip-01-inspect/chip-07-reversed | 同上 | **已归档·通过** |
| C3 | 构建产物核对 | `npm run build` exit 0（tsc 0 错）、`base: "./"` | `apps/lab-next/dist/`；`build.log` | **通过（云端最终轮 exit 0）** |
| C4 | 旧版回归不被破坏 | `npm run check:analog` exit 0；旧 733.x 未进判分 | `check-analog.log` | **通过** |
| C5 | 未决项口径复核 | §⑤ 各项在 ISSUES/SOP/矩阵一致；B2 不编造数值 | `qa/ISSUES.md`、`sop/` | **已核对** |
| C6 | 回滚方式 | 交付仅位于 `apps/lab-next/`、`docs/deepseek/` 与测试/工具脚本；回滚切回 `a0f4632` 或本提交前基线即可 | 分支 `deepseek/lab-rewrite`；提交 `56e366e` | **已核对** |

## ⑦ 签字 / 结论栏（模板，待云端复验回填）

| 角色 | 姓名/Agent | 结论（通过 / 有条件通过 / 不通过） | 遗留项与条件 | 日期 | 签字 |
|---|---|---|---|---|---|
| 验收负责人（MainAgent） |  |  |  |  |  |
| 仿真 lane（Lane 2） |  |  |  |  |  |
| 应用 lane（Lane 3） |  |  |  |  |  |
| UI/课程 lane（Lane 4） |  |  |  |  |  |
| QA lane（Lane 7） |  |  |  |  |  |

**总体结论：通过（DONE）**。最终提交 `56e366e`；云端 E2E `ok=true`（smoke 5/5、chipFlow 15/15、layout 11/11、uce pass、pageErrors/requestFailed/badResponses=0），sim 69/69、ui 49/49、props missing=0/extra=0、build exit 0；关键截图人工复核通过；B2 实物标定与 T5-APP-11 等仅作已知限制记录。定稿报告见 `team/FINAL_ACCEPTANCE.md`。

> 回填要求：E2E 未通过项在结论中逐条列明编号、现象与恢复路径；不得把 pending/未验项记为通过。
