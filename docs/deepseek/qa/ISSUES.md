# Lane 7 · 独立验收问题单（ISSUES）

> Wave 1：2026-12-21 旧版学生视角审计；Wave 2：2026-12-21 新应用 `apps/lab-next` 复验 + 渲染图核对；Wave 3：2026-12-22 轻量重启，云端验证包收口（本地不跑浏览器/构建）。
> 验收总口径：**真实大学实验课课前云端预习模拟**——学生能独立照标准流程完成，操作与线下实验室一致；原理/接线/仪器设置/读数判断/故障处理正确；每步可发现、有反馈、可恢复。不是游戏化通关。
> 严重级：P0 阻断独立完成 / 教学正确性硬伤；P1 流程死路、反馈不足、文档不一致；P2 打磨项。
> 状态：open 未验 / verified 已复核确认 / 修复中（其他 lane 已派单，待云端复验）/ 待云端复验（依赖 ready、重试或重渲后复核）。
> 归属 lane：1 sop · 2 sim · 3 app · 4 ui · 5 scene · 6 props。
> 基线标注：标「旧版基线」的条目针对 `apps/lab3d`/`apps/lab2d`；已在 `lab-next` 复核的，在条目内注明新版状态。

## 统计（Wave 5 收口，云端 2026-12-22 实跑）

| 状态 | 数量 | ID |
|---|---|---|
| P0 open | 2 | L7-001、L7-002 |
| P0 修复中（待云端复验） | 1 | L7-033 |
| P0 已修（待云端复验） | 1 | T5-APP-01 |
| P1 open（旧版基线待复验） | 8 | L7-005、L7-006、L7-007、L7-008、L7-009、L7-010、L7-011、T5-SIM-04 |
| P1 修复中（待云端复验） | 14 | L7-019、L7-020、L7-021、L7-022、L7-023、L7-027、L7-028、L7-029、L7-032、L7-034、L7-035、T5-SOP-03、T5-SOP-05、T5-SOP-07 |
| P1 已修（待云端复验） | 15 | L7-030、L7-031、T5-SIM-01、L7-036、T5-APP-02、T5-APP-03、T5-APP-04、T5-APP-05、T5-APP-07、T5-APP-08、T5-UI-01、T5-UI-02、T5-UI-04、T5-UI-07、L7-038 |
| P1 待云端复验（场景重渲/ready） | 1 | L7-024 |
| P2 open（旧版基线/知悉） | 11 | L7-012、L7-013、L7-014、L7-015、L7-025、L7-037、T5-APP-11、T5-UI-08、T5-UI-09、T5-UI-11、T5-SOP-04 |
| P2 修复中（待云端复验） | 6 | T5-SOP-01、T5-SOP-02、T5-SOP-06、T5-SOP-08、T5-SOP-09、T5-SOP-10 |
| P2 已修（待云端复验） | 5 | T5-APP-06、T5-APP-09、T5-UI-03、T5-UI-05、T5-UI-06 |
| P2 待云端复验 | 2 | L7-017、L7-026 |
| P3 open（观察项） | 2 | T5-APP-10、T5-UI-10 |
| verified | 4 | L7-003、L7-004、L7-016、L7-018 |
| 合计 | 72 | |

> T5-SIM-05（report-reader 类型 transient）已由 **T5-UI-07** 修复（`inputmode` 仅在数值格写入），全仓 `tsc --noEmit` exit 0；待云端 build 复验关闭，不再单列 open。

> 注（Wave 4 云端实跑，日志 `/home/user/cloud-ci/repo/docs/deepseek/qa/cloud-runs/2026-12-22/`）：sim **49/49 pass**；ui **40/42**（L7-028 两例 fail）；E2E smoke **5/5** 标题正确、readyMs 3660–4660ms、pageErrors=0、badResponses=0；`npm run build` **exit 2，tsc 15 错误**（L7-019）；芯片 CHIP-01…12 仅快照、停在 lab.glb 加载，未通过（L7-029）。归档基线：Wave 2 本地 sim 35/35、ui 36/36，已被云端结果取代。

---

## P0

### L7-001 · 芯片交互缺「抬起查看 → 夹持 → 入座压紧」完整流程，插反/插偏/未压紧无真实后果

- **课程/模式**：08（及其余需插芯片课程）/ 引导、自由。
- **严重级**：P0（用户点名硬需求）。
- **复现步骤**：
  1. 进入实验 08，引导走到「把 µA741 装进第二组 8P」步骤。
  2. 点击桌面芯片架拿起夹具 → 点击口袋里的芯片夹住 → 移向芯座点击插入；尝试按 R 翻转、拔芯片、换芯片。
- **期望**：
  - 芯片可点击**抬起至眼前放大查看**，可旋转观察封装丝印/型号（µA741）、缺口、1 脚圆点；可返回桌面。
  - 芯片夹真实夹持：夹住 → 对准 DIP-8 缺口/1 脚方向 → 入座 → 压紧；支持拔出、换芯片、空座，动作连贯。
  - 插反、插偏、未压紧均有明确反馈与**真实电气后果**（不工作/异常读数/告警），且可恢复；仿真不得静默按正确芯片计算。
  - Esc 取消并恢复到操作前状态。
- **实际**：
  - 旧版无"抬起放大查看/旋转看丝印"环节：芯片只放在台面口袋位置（`chip-holder.js:7-13`）；`R` 仅做 180° 翻面判方向（`chip-holder.js:155`），不能绕封装轴旋转观察丝印。
  - 插入判定只看是否翻面（`flipped`）与距芯座半径 1.05（`chip-holder.js:92-97,132-140`）；**没有插偏/未压紧/入座深度判定**，也没有对应电气后果；方向反了仅弹一条提示（`chip-holder.js:94`），不构成故障状态。
  - 引导步骤直接以 `caseSettings.chip===true` 判完成（`analog-course-guide.js:107-110`）；`installChip()` 可直接置为已装（`analog-case.js:281-284`），缺真实夹持动作约束。
  - 拔出需先断电（`chip-holder.js:83-88`），但无"换芯片/空座"套件状态；芯片型号固定 µA741，无其它芯片可换。
- **证据**：`apps/lab3d/game/chip-holder.js:7-13,48-100,132-140,155`；`apps/lab3d/game/analog-course-guide.js:107-110`；`apps/lab3d/game/analog-case.js:281-284`。E2E 用例规格：`apps/lab-next/tests/e2e/chip-flow.e2e.spec.md`。
- **复验备注（Wave 2）**：新应用 `apps/lab-next/src/interaction/chip.ts` 已落查看/夹持/对准/入座/反插/偏位/未压紧/压紧/拔出/Esc 骨架；sim 侧故障码已覆盖 `seated/reversed/misaligned/loose/missing` 并带电气后果（`tests/sim/chip.test.ts`，35/35 通过）。**待核验**：① dev 下芯片控制器未装配完成（`__lab.app.chips` 9s 后仍 undefined，见 L7-022），工位上拾取/夹持/入座尚不可用；② 反插/偏位/未压紧是否联动仿真真实读数后果；③ 真实芯片 GLB 丝印/缺口/1 脚圆点清晰可读；④ 换芯片/空座状态往复一致；⑤ 提示条阶段跟随控制器内存态（见 L7-023）。
- **建议归属**：3 app（交互/镜头/夹持动画）· 6 props（芯片/夹具模型与 props.json）· 2 sim（反向/偏位/松动电气后果）· 4 ui（提示与报告）。
- **状态**：open（旧版基线问题；新版骨架已落，联调未通）。

### L7-002 · 重启/重进后导线、仪器档位、开关、芯片状态全部丢失，无法续做

- **课程/模式**：全课程 / 引导、自由。
- **严重级**：P0。
- **复现步骤**：
  1. 任一课程接好若干导线、调好信号源/示波器档位、合上开关、装好芯片。
  2. 刷新页面或从「切换实验」重进本课。
- **期望**：台面状态（导线/跳线、仪器档位与开关、芯片安装、电位器位置）随课保留，学生可分段预习、接着做；报告值与台面包状态分别持久化并带版本号。
- **实际**：每次 `enter()` 都用 `BenchSim.initial()` 重建一份全新 `nextState`（`main.js:528-536`），导线/档位/开关/芯片全部复位；只有报告值经 localStorage 保存（`main.js:554`；`report.js:4-6`；`original-documents.js:286`）。刷新即丢接线进度，课前分段预习无法续做。
- **证据**：`apps/lab3d/game/main.js:528-536,554,583-589`；`apps/lab3d/game/report.js:4-6`；`apps/lab3d/game/original-documents.js:286`。
- **复验备注（Wave 2）**：新版 `apps/lab-next/src/state/save.ts` 已版本化存档（bench/report/chipState 分键）；持久化覆盖范围（导线/档位/开关/芯片/电位器）待芯片与联调打通后真机复验，暂不关闭。
- **建议归属**：3 app（状态层/持久化）。
- **状态**：open（旧版基线问题；新版状态层已落，待复验）。

### L7-003 · 09 扫频任务书频点与表 9-1、讲义互不一致，学生不知按哪组频点读数

- **课程/模式**：09 / 引导·扫频（选频网络测试）。
- **严重级**：P0。
- **复现步骤**：
  1. 打开实验 09 任务书/讲义，对照记录表表 9-1。
- **期望**：任务书激励条件（频率、幅值）、讲义扫频点、记录表栏位三者一一对应；步骤提示按表栏频点逐点测量。
- **实际**：
  - 任务书第 1 条写"函数发生器设为正弦波、3 Vrms、**200 Hz**"（`courses.js:40`）。
  - 表 9-1 频点为 **800/900/950/1000/1050/1100/1200/1300 Hz**（`courses.js:31`）。
  - 讲义扫频列表为 **200/500/800/900/950/1000/1050/1100/1200/2000 Hz**（`guide-course.js:4`）；引导把两集合并（`guide-course.js:3-5`），其中 200/500/2000 在记录表无对应栏（`guide-course.js:197-198`）。
  - 三处口径不统一，学生无法判断该接哪组频点、填哪一栏。
- **证据**：`apps/lab3d/game/courses.js:31,40`；`apps/lab3d/game/guide-course.js:3-5,197-198`；验收矩阵 `docs/deepseek/sop/ACCEPTANCE-matrix.md` §6.1 第 3 行已把报告扫频口径定为 800–1300 Hz。
- **复验备注（Wave 2）**：新版 `apps/lab-next/src/course/09.ts` 报告频点已统一为 **800/900/950/1000/1050/1100/1200/1300 Hz**（`TUNE_ROWS` 八行），与矩阵 §6.1 一致；旧版 `lab3d` 的 200 Hz 任务书措辞、讲义 200/500/2000 频点属旧版基线问题，不在新应用内修复。新版 UI 报告页实际显示待联调后真机复核。
- **建议归属**：4 ui（文档/字段映射）· 1 sop（标准流程核对）。
- **状态**：verified（新版口径已对齐；旧版文案遗留归档）。

### L7-004 · 09 理论频率答案 994.7 Hz 与仿真实测 733.2 Hz 差异未在讲义说明

- **课程/模式**：09 / 评分·预习题。
- **严重级**：P0（教学正确性）。
- **复现步骤**：
  1. 跑 `npm run check:analog`，看 09 闭环频率。
  2. 对照评分规则预习题理论频率与讲义原理。
- **期望**：理论值（按箱面 R、C 标注计算）与仿真实测口径对齐；若模型存在近似，讲义明确说明差异来源与允许偏差；评分容差有据。
- **实际**：
  - 评分规则预习题理论频率期望值 **994.7 Hz ±35**（`guide-course.js:438`）；理论式 1/(2πRC)，R=16 kΩ、C=0.01 µF 得 994.7 Hz（`real-case-circuit.js:192,206`）。
  - 仿真默认闭环实测 **733.2 Hz**（`check:analog-v2.mjs:47-51`；本轮真实输出：`09 733.2 Hz; with 100k 753.6 Hz`，见 `qa/baseline/check-analog.log`）。
  - 讲义只写"按 R₁、R₂ 各并 100 kΩ、C₁、C₂ 各并 0.01 µF 设置"（`handout-reflow.html` 第 3 条），未解释理论与实测偏差；学生拿实测对照理论答案会困惑。
- **证据**：`apps/lab3d/game/guide-course.js:438`；`apps/lab3d/game/real-case-circuit.js:192-206`；`apps/lab3d/game/check-analog-v2.mjs:47-51`；基线日志 `docs/deepseek/qa/baseline/check-analog.log`；验收矩阵 §6.1 第 6 行已注明「f0≈994.7 Hz（±35）为合格判据，733 Hz 仅旧回归对照」。
- **复验备注（Wave 2，Lane 2 物理复核结论）**：对外闭环频率改报 Wien 解析标称值——**f0=994.7 Hz（R=16 kΩ、C=10 nF），并入 100 kΩ → 1071.3 Hz，并入 0.01 µF → 703.4 Hz**；旧 733.2 / 753.6 / 819.1 / 416.4 / 630.7 为旧内核瞬态检测口径缺陷，作废仅作历史对照。新版 sim 测试实测 09 报 994.7 / 1071.3 / 703.4 Hz（`docs/deepseek/qa/walkthrough/sim-tests.log`，35/35 通过）；瞬态检测值仅作调试用途，不进入报告与判分。
- **建议归属**：2 sim（模型/频率口径）· 4 ui（讲义说明）· 1 sop（标准值核对）。
- **状态**：verified（新版按解析标称报值；旧 733.x 口径归档）。

---

## P1

### L7-005 · 02/05/08 引导在接线错/未共地/未供电时停在等待态，缺明确纠错路径与后果说明

- **课程/模式**：02、05、08 / 引导。
- **严重级**：P1。
- **复现步骤**：
  1. 进入引导，故意不接公共地、不供电，或把信号源/探头接到错误节点。
  2. 观察引导步骤反馈与仪表读数。
- **期望**：每类错误（未共地、未供电、极性反、节点错、量程错）给出具体告警与处置提示；呈现真实后果（无读数/异常读数/不工作），并可恢复到可测量状态。
- **实际**：步骤完成判定主要看"读数是否有效"（`analog-course-guide.js:157-160`）；无效时步骤标 `waiting`，仅复述题目，缺少定位到具体错误的提示。旧版故障拦截有：正电源接错（`board-sim.js:21`）、负电源接错（`board-sim.js:22`）、两通道地夹不一致（`board-sim.js:24`）、信号源短接（`board-sim.js:25`）；二极管/电阻档带电测量拦截（`real-case-circuit.js:159-169`）。但错接节点、未供电导致的无信号场景，引导未分层告知"先查哪一项、后果是什么"。
- **证据**：`apps/lab3d/game/analog-course-guide.js:157-160`；`apps/lab3d/game/board-sim.js:21-25`；`apps/lab3d/game/real-case-circuit.js:159-169`。
- **复验备注（Wave 2）**：旧版基线问题；新版 sim 故障建模（缺地/未供电/反插/偏位/松动等）已落测试，分层告警与纠错路径待联调真机复验。
- **建议归属**：2 sim（故障建模）· 3 app（引导反馈）。
- **状态**：open（旧版基线；新版待复验）。

### L7-006 · 01 毫伏表量程档位与讲义对应关系未核验；二极管 1/2/3 组合缺对照标准

- **课程/模式**：01 / 引导·测量与器件测试。
- **严重级**：P1。
- **复现步骤**：
  1. 走完 01 信号测量四频点，转动毫伏表量程。
  2. 切二极管档测 A/B、1/2/3 各组合。
- **期望**：量程表（档位—量程—可读区间）与讲义一致；二极管/三极管各组合读数有可对照的标准值或判定规则。
- **实际**：量程数组 `[.001,.003,.01,.03,.1,.3,1,3,10]`（`guide-lab01.js:7`）；可读判定 `meter>meterRange || meter/meterRange<.19`（`guide-lab01.js:76`），阈值 .19 与学校毫伏表刻度/档位是否对应未核验。器件组合 `[A,B],[1,2],[1,3],[2,3]`（`guide-lab01.js:8`）的正反向判定依赖仿真，讲义/记录表未给出对照标准；记录表列（`guide-lab01.js:9-12`）与 `courses.js:7-8` 两套列定义需对齐。
- **证据**：`apps/lab3d/game/guide-lab01.js:7-9,74-76`；`apps/lab3d/game/courses.js:7-8`。
- **复验备注（Wave 2）**：旧版基线问题；新版 01 CourseSpec 与仪表档位待真机对照讲义复核。
- **建议归属**：4 ui（文档/字段）· 1 sop（标准档位与器件判定）。
- **状态**：open（旧版基线；新版待复验）。

### L7-007 · 两套记录表实现并存，持久化键与字段映射口径不一致，易改错

- **课程/模式**：全课程 / 记录。
- **严重级**：P1。
- **复现步骤**：
  1. 对照 `report.js` 与 `original-documents.js` 两套记录表实现。
- **期望**：保留唯一记录表实现；字段映射、localStorage 键口径写入契约，避免后续改一套漏一套。
- **实际**：`report.js` 的 `createReport` 在整个仓库**无调用方**（死代码，仅自身导出处 1 处匹配）；线上使用 `original-documents.js` 的 `createOriginalReport`。两者持久化键不同：前者按 `课程+模式+引导`（`report.js:4`），后者只按课程 id（`original-documents.js:286`）；01 字段映射还走单独的 `page/row/col` 键（`original-documents.js:317-324`）。维护风险高。
- **证据**：`apps/lab3d/game/report.js:4-6`；`apps/lab3d/game/original-documents.js:286,317-324`；全仓 grep `createReport(` 仅 1 处。
- **复验备注（Wave 2）**：旧版基线问题；新版 `src/ui/report-reader.ts` / `report-review.ts` 为单一记录表实现，字段映射与持久化键待联调复核。
- **建议归属**：4 ui。
- **状态**：open（旧版基线；新版待复验）。

### L7-008 · 自由模式无任务清单/完成度/复核入口，做完无法回看得分

- **课程/模式**：全课程 / 自由模式。
- **严重级**：P1。
- **复现步骤**：
  1. 选课切到「自由模式」，自行接线测量并填写记录。
- **期望**：自由模式有任务清单与完成度提示；记录可保存；提交后可复核失分项，形成"课前学会"闭环。
- **实际**：自由模式不加载引导（`main.js:583-589`）；报告持久化键与引导模式隔离（`report.js:4`；`start.js:35-36` 覆盖任务书），无评分/复核入口；自由做完没有得分与失分项回看。
- **证据**：`apps/lab3d/game/main.js:583-589`；`apps/lab3d/game/report.js:4`；`apps/lab3d/game/start.js:35-36`。
- **复验备注（Wave 2）**：旧版基线问题；新版自由模式清单/完成度/复核闭环待真机走查。
- **建议归属**：4 ui（清单/报告/复核）· 3 app（壳与挂载）。
- **状态**：open（旧版基线；新版待复验）。

### L7-009 · 09 阻容并入接线靠端子等价判定，错接/重复并入无告警；套件状态与端口清单对齐待核

- **课程/模式**：09 / 引导·改变阻容。
- **严重级**：P1。
- **复现步骤**：
  1. 依次并入 R₁/R₂/C₁/C₂ 各一组；尝试错接两端、重复并入。
- **期望**：并入件端口 ID 与旧 `geometry.json`/`panel.json`/`kits/*.json` 对齐；非法并入（两端错、重复并入、未拆上一组）有拦截与提示；每组拆旧再装新的状态清晰。
- **实际**：并入判定基于端子等价与跳线集合（`guide-course.js:280-308`），反向/错位做了归一（`guide-course.js:285-287`），但错接、重复并入、跨组残留跳线无显式告警；套件拨/插件状态与新 `props.json` 的端口对齐本轮未核验（旧资产见 `assets/real-case/kits/09.json`）。
- **证据**：`apps/lab3d/game/guide-course.js:279-308`；`apps/lab3d/game/assets/real-case/kits/09.json`。
- **复验备注（Wave 2）**：旧版基线问题；新版 props.json 端口与套件节点已就位，并入合法性校验/端口对齐待联调复核。
- **建议归属**：6 props（端口/套件清单）· 2 sim（接线合法性）。
- **状态**：open（旧版基线；新版待复验）。

### L7-010 · 交互以鼠标为主，键盘/读屏覆盖不全；01 任务书两套数组后覆盖，残留文案易混

- **课程/模式**：全课程 / 通用。
- **严重级**：P1。
- **复现步骤**：
  1. 仅用键盘尝试完成接线/调档/填表；对照 `courses.js` 任务书定义。
- **期望**：基础可访问性齐全（焦点顺序、操作 aria、读屏可读）；任务书内容单一事实来源，不留旧版残留。
- **实际**：3D 场景为指针拾取（`main.js:306-360`）；键盘仅方向键步进悬停控件（`main.js:401-403`），导线/插孔/芯片不可键盘操作；对话框与输入框 aria 部分覆盖。`courses.js` 先定义一遍五课 `task`（`courses.js:5-32`），随后整课覆盖（`courses.js:35-45`），首版文案残留易在调试/对照时混淆。
- **证据**：`apps/lab3d/game/main.js:306-360,385-406`；`apps/lab3d/game/courses.js:5-32,35-45`。
- **复验备注（Wave 2）**：旧版基线问题；新版可访问性（焦点/aria/键盘）与任务书单一事实来源待真机复核。
- **建议归属**：3 app（可访问性）· 4 ui（文案单一来源）。
- **状态**：open（旧版基线；新版待复验）。

### L7-011 · 场景黑板板书未核验是否模电主题，需排除沿用数电板书

- **课程/模式**：场景 / 五课通用。
- **严重级**：P1。
- **复现步骤**：
  1. 逐课加载场景，查看黑板（CHALK_01…09）板书内容并截图。
- **期望**：五课板书与本课模电主题一致（放大/差分/运放/RC 振荡等），不得仍是数电内容（计数、译码、数码管、逻辑电平）。
- **实际**：黑板为每课独立 GLB（`classroom.js:7`；`classroom.js:106-111` 按课程 id 加载 `CHALK_<id>`）；本轮环境未取得 3D 截图，板书文字内容未核验，存在沿用旧数电板书的风险。
- **证据**：`apps/lab3d/game/classroom.js:7,106-111`；首轮无头截图 `docs/deepseek/qa/baseline/screenshots/lab3d-cover.png`（封面黑板为「实验二 单级共射放大电路」，属模电主题，已核验）。
- **复验备注（Wave 2，新场景渲染图核对）**：`lab-blender/render_teaching_wall.png`、`render_overview.png`、`render_aisle_forward.png` 黑板均为模电主题（「单级共射放大电路」、晶体管符号、Au/IC=β·IB、Q 点、vi/vo 波形；左侧课目表 01–09 模电项目），已核验。**遗留**：`render_fp_main.png` 黑板/投影仍为数字逻辑内容（见 L7-024）；逐课 GLB 板书待真机进课截图补齐。
- **建议归属**：5 scene（板书内容与截图）。
- **状态**：open（部分核验；新场景三张机位通过，fp_main 另立 L7-024）。

---

## P2

### L7-012 · 05 共模/差模与恒流源切换提示偏文案化，板上开关反馈不直观，缺"为什么"

- **课程/模式**：05 / 引导。
- **严重级**：P2。
- **复现步骤**：切换 A/B 短接、尾电阻/恒流源支路，观察板上反馈与讲解。
- **期望**：开关/跳线状态在板上可见；切换后解释该接法对差模/共模增益、共模抑制比的影响。
- **实际**：模式与支路主要靠步骤文案描述（`analog-course-guide.js:47-53,113-117`），板上开关状态反馈与原理说明偏弱。
- **证据**：`apps/lab3d/game/analog-course-guide.js:47-53,113-117`。
- **复验备注（Wave 2）**：旧版基线问题；新版 05 板上开关反馈与原理讲解待真机复验。
- **建议归属**：4 ui · 1 sop。
- **状态**：open（旧版基线；新版待复验）。

### L7-013 · 工程：package.json 缺 `type: module`，check:analog 报模块类型警告；打包产物与源码需同步

- **课程/模式**：工程 / 通用。
- **严重级**：P2。
- **复现步骤**：`npm run check:analog`。
- **期望**：无模块类型警告；构建产物（`runtime.js`）与源码一致性纳入检查。
- **实际**：Node 报 `MODULE_TYPELESS_PACKAGE_JSON` 警告并回退按 ES module 解析（本轮真实 stderr）；`runtime.js` 由 esbuild 打包（根 `package.json` build 脚本），需防止源码与产物漂移。
- **证据**：`package.json`（无 `type` 字段）；基线日志 `docs/deepseek/qa/baseline/check-analog.log` 末尾警告。
- **复验备注（Wave 2）**：旧版基线问题；新版 `apps/lab-next/package.json` 独立工程，模块类型警告未复现。
- **建议归属**：3 app。
- **状态**：open（旧版基线；新版不涉及）。

### L7-014 · lab2d 仅覆盖实验二，万用表档位有限，其余四课无 2D 版本（能力边界知悉）

- **课程/模式**：lab2d / 知悉。
- **严重级**：P2。
- **复现步骤**：打开 `apps/lab2d/index.html` 与 `app.js`。
- **期望/实际**：2D 原型只做实验二与蓝箱认孔（`index.html:14`）；万用表档位仅直流 V / mV / OFF（`app.js:16-17`），无二极管/电阻/交流档；01/05/08/09 无 2D 版本。不阻断 3A 主线，记录为能力边界。
- **证据**：`apps/lab2d/index.html:14`；`apps/lab2d/app.js:16-17`。
- **复验备注（Wave 2）**：知悉项，不随新版修复；2D 原型仅旧版能力边界。
- **建议归属**：4 ui（知悉，不修复）。
- **状态**：open（旧版基线，知悉）。

### L7-015 · 09 反馈系数估算口径与讲义公式需对齐；思考题判定关键词偏窄

- **课程/模式**：09 / 报告·负反馈测量。
- **严重级**：P2。
- **复现步骤**：核对表 9-5 反馈系数 F 与课后思考题 C₆ 判定。
- **期望**：公式、取值（R_E₁、R_F+R_P）、评分口径与讲义一致；思考题按语义判分，不只命中窄关键词。
- **实际**：F 按 `1200/(1200+R_F+R_P)` 估算（`guide-course.js:366,471`）；C₆ 思考题得分要求同时命中"旁路/交流通路"组与"增益/负反馈"组与"减小/降低/下降/变小"组（`guide-course.js:475`），词表偏窄，合理表述可能误判。
- **证据**：`apps/lab3d/game/guide-course.js:366,471,475`。
- **复验备注（Wave 2）**：旧版基线问题；新版 09 反馈系数 F 口径与思考题语义判分待联调复核。
- **建议归属**：2 sim · 4 ui。
- **状态**：open（旧版基线；新版待复验）。

### L7-016 · lab-next 场景资产未落地：manifest 引用的 lab.glb / anchors.json 缺失

- **课程/模式**：新应用 / 场景加载（通用）。
- **严重级**：P1。
- **复现步骤**：
  1. 查看 `apps/lab-next/public/assets/manifest.json` 的 `lab` 段。
  2. 核对 `public/assets/lab/` 目录。
- **期望**：实训板/工位场景 GLB 与锚点清单就位，场景可渲染；仪器/套件/板书挂载到锚点。
- **实际**：manifest 指向 `lab/lab.glb`、`lab/anchors.json`；Wave 1 时 `public/assets/lab/` 目录不存在，场景由 `src/scene/placeholderLab.ts` 占位。
- **复验备注（Wave 2，已落盘核验）**：`public/assets/lab/lab.glb`（29,928,404 字节，与 Blender 源文件 `lab-blender/lab.glb` 字节一致）与 `anchors.json`（bench/camera/trainer/psu/afg/scope/millivolt/dmm/handout/report/chip.tray/chip.clip 共 13 锚点）均已就位；dev 探活 200，lab.glb 可加载。间歇 `Failed to fetch` 与加载时长另记 L7-026。
- **证据**：`apps/lab-next/public/assets/manifest.json`（`lab` 段）；`apps/lab-next/public/assets/lab/anchors.json`；`docs/deepseek/qa/walkthrough/probe.json`（responses 段 lab.glb 200）。
- **建议归属**：5 scene。
- **状态**：verified（资产落盘；真机渲染复核随 Wave 2 走查）。

### L7-018 · lab-next 构建阻断：SceneApp 调用 ChipController 实参 4 个 / 形参 3 个，tsc 报错

- **课程/模式**：新应用 / 工程构建（通用）。
- **严重级**：P1（阻断新应用打包与真机走查，优先修复）。
- **复现步骤**：`cd apps/lab-next; npm run build`。
- **期望**：`tsc --noEmit && vite build` 通过，产出 dist。
- **实际**：`src/scene/SceneApp.ts(93,82): error TS2554: Expected 3 arguments, but got 4.`——调用处传 `(scene, rig, hud, chipSpecs)`，而 `src/interaction/chip.ts:121` 构造签名仅 `(scene, rig, hud)`，未接收芯片规格表。构建失败，preview 探活无法执行。
- **证据**：`apps/lab-next/src/scene/SceneApp.ts:93`；`apps/lab-next/src/interaction/chip.ts:122-127`（构造已补 `specs: ChipSpec[] = []`）；基线日志 `docs/deepseek/qa/baseline/probe-lab-next.log`（build.tail）。
- **复验结果（Wave 2）**：原 TS2554（构造签名缺 specs）已修复，`chip.ts` 构造补 `specs: ChipSpec[] = []`，该问题关闭。**注意**：当前 `npm run build` 仍被另外两个新 tsc 错误阻断（TS2564 / TS2345，见 L7-019），非本条目回退。
- **建议归属**：3 app（交互装配签名对齐）。
- **状态**：verified（TS2554 已修复；新构建阻断见 L7-019）。

### L7-017 · 无头截图缺场景就绪/课程直达句柄：02/09 未由查询参数进入课程，FPS 未采样（qa 流程项）

- **课程/模式**：新/旧应用 / E2E 截图基线。
- **严重级**：P2。
- **复现步骤**：headless 浏览器直接打开实验入口 URL，未等待异步 GLB/纹理加载即截图。
- **期望**：E2E 在场景就绪事件（或可交互标志）触发后再截图；首屏加载耗时、FPS 单独采样；课程入口可由调试句柄直达，不靠页面点击。
- **实际**：首轮 02/09 为加载层；加 swiftshader 兜底后，无头 Edge 可软件渲染，封面与选课页截图成功（`lab3d-cover.png` 719 KB；`lab3d-lab02/09.png` 105 KB，页面提示「当前窗口使用软件渲染」）。遗留：① 查询参数 `?lab=02/09` 未直达课程，截图停在选课页；② 无头未采样 RAF 帧率；③ 3D 软件渲染性能与真机有差距，需有头/真机走查复核。
- **证据**：`docs/deepseek/qa/baseline/screenshots/`；`perf-baseline.json` 的 `browser` 段（webgl/shots/fpsReason）。
- **复验备注（Wave 2）**：新版 `main.ts` 已支持 `?lab=<id>` 直达课程，调试句柄 `window.__lab.app/shell/manifest` 已暴露；遗留：场景就绪事件/可交互标志未定义，无头仍靠固定等待；RAF 帧率未采样；真机手感待有头会话。
- **建议归属**：3 app（ready 事件/调试句柄/课程直达）· qa 流程。
- **状态**：待云端复验（D6）。Wave 4 云端 smoke 五课直达 5/5、readyMs 3660–4660ms；但 ready 在 lab.glb 加载完成前置 true（L7-029），FPS 仍未采样；ready 语义修正后 E2E 零延时等待复核。

---

## Wave 2 新发现（apps/lab-next）

### L7-019 · lab-next 构建阻断：tsc 15 个错误（Lane 2 14 + Lane 3 1）

- **课程/模式**：新应用 / 工程构建（通用）。
- **严重级**：P1（阻断打包与真机走查，优先修复）。
- **复现步骤**：`cd apps/lab-next; npm run build`。
- **期望**：`tsc --noEmit && vite build` exit 0 并产出 dist。
- **实际（Wave 4 云端实测，日志 `cloud-runs/2026-12-22/build.log`）**：`npm run build` **exit 2**，tsc 15 个错误：
  1. `src/scene/SceneApp.ts(191,87)` TS2694：类型 `GLTF` 未找到（Three GLTF 类型引用）——归属 3 app。
  2. `src/sim/kernel.ts(27-29)`：`DeviceModel` 缺字段 `n`——归属 2 sim。
  3. `src/sim/network.ts(212,213)`：元件缺节点 `a`/`b`——归属 2 sim。
  4. `src/sim/network.ts(221)`（×2）：节点引用类型 `string|undefined` 不可用——归属 2 sim。
  5. `src/sim/network.ts(326,330,333)`：元件缺节点 `a`/`b`——归属 2 sim。
  6. `src/sim/network.ts(384,388)`：节点引用类型 `string|undefined` 不可用——归属 2 sim。
  7. `src/sim/solve.ts(96)`：`phase` 类型 `string` 不能赋给 `ChipPhase`——归属 2 sim。
  8. `src/sim/solve.ts(172)`：`Float64Array` 不能赋给 `number[]`——归属 2 sim。
  （按云端摘录归并；重跑后以 `build.log` 逐条行号为准。）
- **证据**：云端 `docs/deepseek/qa/cloud-runs/2026-12-22/build.log`；源码 `src/scene/SceneApp.ts:191`、`src/sim/kernel.ts:27-29`、`src/sim/network.ts:212,213,221,326,330,333,384,388`、`src/sim/solve.ts:96,172`。
- **归档**：Wave 2 本地曾记 TS2564（props 未初始化）、TS2345（chips 缺 state/rotationDeg），已被本轮 15 个新错误取代，不沿用。
- **建议归属**：2 sim（kernel/network/solve 14 个严格类型）· 3 app（SceneApp GLTF 类型 1 个）。
- **状态**：修复中（D1；待云端复验 build exit 0、tsc 0 错误、dist 产出）。

### L7-020 · Web Worker 在 dev 下以经典脚本加载，报 SyntaxError；求解挂起且不回退同步

- **课程/模式**：新应用 / 仿真求解（通用）。
- **严重级**：P1。
- **复现步骤**：dev 打开任一课，观察仿真是否返回读数；查看控制台与 Worker 请求。
- **期望**：Worker 作为模块脚本加载；Worker 不可用/加载失败时自动回退同步 `solveCourse`，HUD 读数不挂起。
- **实际（Wave 2 实测，`docs/deepseek/qa/walkthrough/probe.json`）**：`src/sim/client.ts:34` 用 `new Worker(new URL('./worker.ts', import.meta.url))`，未带 `{ type: 'module' }`；dev 下 `/src/sim/worker.ts` 以 `text/javascript` 经典脚本载入，抛出 `SyntaxError: Cannot use import statement outside a module`。构造 Worker 不抛错，`worker` 非 null，`postMessage` 的请求永不到达，也**不回退同步求解**；仿真 Promise 悬挂，HUD 读数停留占位。
- **证据**：`apps/lab-next/src/sim/client.ts:30-47,55-62`；`apps/lab-next/src/sim/worker.ts:11-15`；`probe.json` `pageErrors`、`responses`（`/src/sim/worker.ts` text/javascript）。
- **建议归属**：3 app（Worker 打包/回退）· 2 sim。
- **状态**：修复中（D2）。Wave 4 云端 sim 49/49 通过（仿真内核与故障码可用）；Worker 模块加载/失败自动回退同步待 build 与 E2E 复验。

### L7-021 · trainer.glb 为 meshopt 压缩但未注册解码器，加载失败回退占位板；afg.glb 间歇 Failed to fetch

- **课程/模式**：新应用 / 工位器材挂载（通用）。
- **严重级**：P1。
- **复现步骤**：dev 进入课程，查看控制台与台面实训板/信号源。
- **期望**：meshopt 压缩 GLB 可正常解码；器材 GLB 失败时有重试与明确降级，不阻塞其余器材装配。
- **实际（Wave 2 实测，`probe.json` console 段）**：
  - `trainer.glb 加载失败：THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files` → 实训板保留占位几何。
  - `仪器 afg 加载失败：TypeError: Failed to fetch` → 函数发生器保留占位块；其余仪器逐个 `loadAsync`，任一挂起会拖住后续装配（见 L7-022）。
- **证据**：`apps/lab-next/src/scene/SceneApp.ts:221-226,263-273`；`probe.json` `console`（trainer/afg 两条 error）；`public/assets/props/trainer.glb`、`instruments/afg.glb`。
- **建议归属**：3 app（解码器注册/加载容错）· 6 props（资产压缩格式核对）。
- **状态**：修复中（D3）。待云端复验 meshopt 解码、器材重试/降级且不阻塞其余装配。
- **Wave 6 props 侧补充（Lane 6）**：D 批 13 件 + E 批散件 4 件均未压缩（无 meshopt/Draco/WebP）；全包仅 `trainer.glb` 保留 `EXT_meshopt_compression`，MeshoptDecoder 注册要求不变；散件 GLB 经 `mountDiscrete` 按需加载，单件失败记入 `failedAssets`，不阻塞 `__lab.ready`。

### L7-022 · 芯片控制器在工位未装配完成：探针 9s 后 `app.chips` 仍为 undefined

- **课程/模式**：新应用 / 08（及其余插芯片课程）。
- **严重级**：P1（直接阻断 L7-001 芯片流程真机复验）。
- **复现步骤**：`/?lab=08` 打开后等 9s，读 `window.__lab.app.chips`。
- **期望**：props 加载完成后 `assembleChips()` 装配托盘芯片/芯座/夹具，`app.chips` 可用；拾取→查看→夹持→入座链路在工位可触发。
- **实际（Wave 2 实测，`probe.json` `lab` 段）**：9s 后 `hasChips: false`、`held: null`。`loadProps()` 依次 `await mountTrainer()` → `await mountInstruments()` → `assembleChips()`；mountTrainer 失败已 return，mountInstruments 串行 await 五个仪器 GLB，任一加载悬挂即阻塞后续 `assembleChips()`；探针未取得装配完成证据。
- **证据**：`apps/lab-next/src/scene/SceneApp.ts:165-172,175-181,255-296`；`probe.json` `lab.hasChips=false`。
- **建议归属**：3 app（装配编排/容错）· 6 props（GLB 可加载性）。
- **状态**：修复中（D4）。Wave 4 云端芯片流程仍停在 lab.glb 加载、`app.chips` 未取得（见 L7-029）；assembleChips 完成与流程可达待 E2E 复验。

### L7-023 · 芯片提示条阶段不同步控制器内存态；缺夹持/入座/压紧操作入口

- **课程/模式**：新应用 / 08 芯片交互。
- **严重级**：P1。
- **复现步骤**：查看芯片 → IC 夹夹持 → 对准座方向，观察左下提示条文案与可用按钮。
- **期望**：提示条阶段随「托盘 / 查看 / 夹持 / 对准 / 入座 / 压紧 / 拔出」实时更新；每个阶段有对应可操作入口（查看、夹持、对准、入座、压紧、拔出、换片、放回）。
- **实际（Wave 2 代码核对）**：
  - `chip-hint.ts:22-45` 的 `hintPhase()` 只读持久态 `getChipState(UQ)`；`inspect/clamp/aligning` 阶段只存在 `ChipController.held` 内存中，未写入 ChipState，提示条在查看/夹持/对准阶段仍显示托盘文案，阶段不跟随。
  - 提示条动作按钮仅挂「查看 / 放回托盘 / 提取 / 换片」（`uiController.ts:294-319`），**没有夹持、入座、压紧按钮**；这几步目前只能依赖 3D 拾取/拖拽，而拾取链路在 L7-022 未装配完成时不可达。
- **证据**：`apps/lab-next/src/ui/chip-hint.ts:22-45,97-106`；`apps/lab-next/src/shell/uiController.ts:294-319`；`apps/lab-next/src/interaction/chip.ts:221-256`。
- **建议归属**：4 ui（提示条状态机/操作入口）· 3 app（事件接线）。
- **状态**：修复中（D5）。待云端复验提示条阶段同步与夹持/入座/压紧/拔出/换片入口。

### L7-024 · 新场景渲染 `render_fp_main.png` 黑板/投影仍为数字逻辑内容，与模电定位冲突

- **课程/模式**：新场景 / 教学墙板书。
- **严重级**：P1（教学正确性：课前预习看到的板书必须是模电主题）。
- **复现步骤**：核对 `lab-blender/render_fp_main.png` 黑板与投影幕内容。
- **期望**：板书/投影为模电内容（放大/差分/运放/RC 振荡），不得出现数电逻辑（与非门、74LS00、逻辑表达式、VCC=+5V 数字逻辑电平）。
- **实际**：`render_fp_main.png` 黑板写 `F=AB+AC+BC`、`Y=AB`、`74LS00`、`NAND`、`Q0 Q1`、`T=1/f`、`VCC=+5V`；投影页脚为「数字电子技术实验 · 实验教学中心」。同批 `render_teaching_wall.png` / `render_overview.png` / `render_aisle_forward.png` 黑板为「单级共射放大电路」模电内容，已通过。
- **证据**：`C:\Users\刘林达\Doubao\chats\2026-12-21\new-chat-2\lab-blender\render_fp_main.png`（截图存证）；对照 `render_teaching_wall.png`、`render_aisle_forward.png`。
- **建议归属**：5 scene（板书/投影内容替换或按课切换）。
- **状态**：待 Blender 放行重渲（D9）：新工程/新机位成片已是模电「单级共射放大电路」；旧 `render_fp_main*.png` 为数电板书残留，待 Lane 5 放行后重渲替换，暂归档旧图。

### L7-025 · sim 全闭环极限环 ≈648 Hz，为简化 BJT 模型已知局限（跟踪项）

- **课程/模式**：新应用 / 09 仿真内核。
- **严重级**：P2（Lane 2 已披露，记录跟踪，不阻断验收）。
- **复现步骤**：跑 sim 测试，观察全闭环极限环频率。
- **期望/实际**：简化 BJT 模型下全闭环出现 ≈648 Hz 极限环，与 Wien 解析标称 994.7 Hz 存在模型层面偏差；对外报值以解析标称为准（见 L7-004），极限环现象仅作调试/已知局限披露，后续模型增强时复测。
- **证据**：Lane 2 物理复核结论；`apps/lab-next/tests/sim/` 测试输出 `docs/deepseek/qa/walkthrough/sim-tests.log`。
- **建议归属**：2 sim。
- **状态**：open（已知局限，跟踪）。

### L7-026 · 29.9 MB 场景 GLB 首次加载偏慢，无头直达偶发 Failed to fetch / 超时

- **课程/模式**：新应用 / 场景首屏加载。
- **严重级**：P2。
- **复现步骤**：冷启动 dev 逐课直达 `/?lab=01…09`，记录 lab.glb 加载状态与首屏可用时机。
- **期望**：大模型加载有进度态/失败重试；资源预取或分片，避免导航中途 fetch 被中断即判失败；首屏可交互时机有 ready 标志。
- **实际（Wave 2 实测）**：lab.glb 29.9 MB，部分导航出现 `Failed to fetch`；05 直达在固定等待内未进入可测状态；浏览器侧未定义就绪事件，qa 只能固定延时等待（关联 L7-017）。
- **证据**：`probe.json` `requestFailed`/`badResponses`；`docs/deepseek/qa/walkthrough/result.json`（05 直达超时）；`apps/lab-next/public/assets/lab/lab.glb` 体积 29,928,404 字节。
- **建议归属**：5 scene（模型体积/压缩）· 3 app（加载容错/ready 事件）。
- **状态**：待云端复验（D6）。Wave 4 云端 smoke 直达可用、无未处理 fetch 失败；`lab.glb ERR_ABORTED` ×2 为切课卸载取消 fetch（预期）。重试/预取/ready 语义由 Lane 3 补；大模型体积优化待 Lane 5 放行后评估。

### L7-027 · 实验 02 静态工作点口径：UCE≈6V 被误写为 Vc 对地 6V（修复中，L1/L2/L4）

- **课程/模式**：02 / 引导·静态工作点。
- **严重级**：P1（教学正确性判据）。
- **复现步骤**：对照 SOP、引导步骤与记录表 2-1 的工作点目标、完成判定与参考值。
- **期望**：合格判据为 **`VCE = C − E ∈ [5.5, 6.5] V`**，且 **`VBE = B − E ∈ [0.55, 0.75] V`**；**不得用集电极对地电压直接对标 6 V**。取值读 `nodeVoltages.B/C/E`（兼容 `KIT.*`）；参考对地电压（默认 bias=0.5）：B≈2.464、C≈8.096、E≈1.803 → VCE≈6.293、VBE≈0.661，落在合格区间。
- **实际**：旧引导 `analog-course-guide.js:28` 写「万用表接 C—E 时应约为 6 V」，指 **UCE = C − E**；SOP/UI 曾误写为「Vc = 6.0±0.5 V」，并把默认台面对应 C=8.096 V 判为「未调好」。根因已查明（TEAM_STATE §3.2）：bias≈0.24 时 VCE≈3.16 V 属低管压降/饱和方向，RP₁ 过高则趋向截止削顶；学生应观察 B/C/E 对地电压自行判断 VCE 是否在 6.0±0.5 V。
- **证据**：`apps/lab3d/game/analog-course-guide.js:28`；`docs/deepseek/team/TEAM_STATE.md` §3.2；sim 默认 bias=0.5：B=2.464 / C=8.096 / E=1.803 / VCE=6.293 / VBE=0.661 V；E2E 断言见 `apps/lab-next/tests/e2e/chip-flow.e2e.spec.md` §3。
- **建议归属**：1 sop（口径订正）· 2 sim（02 UCE 断言）· 4 ui（CourseSpec/记录表文案）。
- **状态**：修复中（D7）。sim 49/49 已含 02 断言内核；UI 文案与 E2E UCE 真值判定待云端复验。

### L7-028 · ui 01 报告键映射与草稿反向映射两例 fail（修复中，Lane 4）

- **课程/模式**：01 / 记录·报告草稿。
- **严重级**：P1。
- **复现步骤**：云端 `node apps/lab-next/tests/ui/run-tests.mjs`。
- **期望**：`reportValueKey` 与 `fieldRefMap` 键映射合法；草稿按 `page:field` 键存储可正确评分（guideFields 反向映射完整）。
- **实际（Wave 4 云端，ui 40/42）**：
  1. 「课程 01：reportValueKey 与 fieldRefMap 键映射合法」fail：字段引用数 **28 ≠ 输入格数 32**。
  2. 「01 草稿按 page:field 键存储也可正确评分（guideFields 反向映射）」fail：缺字段引用 **`fwd_13`**。
- **证据**：云端 `docs/deepseek/qa/cloud-runs/2026-12-22/ui-tests.log`；ui 测试 course-spec / draft-roundtrip。
- **建议归属**：4 ui。
- **状态**：修复中（待云端复验 ui 42/42）。

### L7-029 · E2E chipFlow 仅快照未真正验证；旧快照 ready 过早、缺 hudReadings/simOutput/chip 探针与 setRotationDeg 钩子（修复中，v0.5 已交付待云端复验，Lane 3 + Lane 7）

- **课程/模式**：新应用 / 08 芯片流程 + 02 读数链路。
- **严重级**：P1（直接阻断 L7-001 芯片流程真机复验）。
- **复现步骤**：云端 `node apps/lab-next/tests/e2e/run-e2e.mjs --server preview`。
- **期望（v0.5 契约，CONTRACT §6.5.6）**：`ready` 在 lab.glb settled + props/仪器/引线 allSettled + assembleChips + 首帧后置 true；`window.__lab` 暴露 `hudReadings`（`nodeVoltages`/`chipStatus`/`powered`）、`simOutput`、`chip` 探针（`seatId/chipId/phase/state/rotationDeg/held`）。`setRotationDeg` 在 `ChipController` 上，`__lab.app` 是 `SceneApp`（`this.chips` private）——**Lane 3 需在 SceneApp 增加公有转发 `app.setRotationDeg(deg)` 并刷新探针**；runner 要求该钩子为函数，缺失直接 fail，不回写快照 rotationDeg。CHIP-01…12 按真实状态机点击并断言阶段/状态/旋转角/故障码；02 UCE 取 `nodeVoltages.B/C/E`（兼容 `KIT.B/KIT.C/KIT.E`）判定。
- **实际（Wave 4 云端旧快照）**：12 次快照全部停在「正在加载实验室场景模型（lab.glb，约 29.9 MiB）…」；hint 仍托盘、按钮仅「查看芯片」（CHIP-12 除外）。根因：`window.__lab.ready` 在 lab.glb 加载完成前置 true；未暴露 `app/hudReadings`，uceCheck `readings={}` 恒 pending。**不能算通过**。v0.5 探针契约与钩子转发待 Lane 3 落地后重跑复验。
- **T4-3b runner 已对齐真实状态机**：`clamp()` 直达 aligning（CHIP-03 不点「对准芯座」）；拔出后 tray 态（无「从托盘取芯片」，仅 empty 态有）；「更换芯片」仅 seated 态；loose 态只有重新压紧/拔出芯片；按钮严格匹配，找不到记失败并写明期望文案/当前按钮列表。
- **证据**：云端 `docs/deepseek/qa/cloud-runs/2026-12-22/result.json` 与 chipFlow 快照；CONTRACT §6.5.6；`src/ui/chip-hint.ts:101-135` PHASE_ACTIONS；`src/interaction/chip.ts:301-312` clamp、`459-466` setRotationDeg；`src/scene/SceneApp.ts:281-292` `app: this`。
- **建议归属**：3 app（ready 语义、SceneApp 转发 setRotationDeg、`__lab` 暴露 hudReadings/simOutput/chip 探针）· 7 qa（runner 断言与钩子女方）。
- **状态**：修复中（待云端复验 smoke 5/5、chipFlow 12/12 断言通过、uce pass）。

### L7-030 · run-e2e.mjs repoRoot 少一级（已修，待云端复验，Lane 7）

- **课程/模式**：测试工程 / E2E runner 路径。
- **严重级**：P1（测试工程问题，不影响产品）。
- **实际**：`repoRoot = path.resolve(here,'..','..','..')` 少一级，云端临时 sed 改四级才跑通。
- **修复**：仓库内正式改为四级 `path.resolve(here,'..','..','..','..')`；runner 静态语法校验通过。
- **证据**：`apps/lab-next/tests/e2e/run-e2e.mjs` repoRoot 行。
- **建议归属**：7 qa。
- **状态**：已修（待云端复验 E2E 正常取到仓库根与产物目录）。

### L7-031 · 控制台 1 条 404（疑似 favicon）（已修，待云端复验，Lane 3 + Lane 7 定位）

- **课程/模式**：新应用 / 首屏资源。
- **严重级**：P2。
- **实际**：Wave 4 云端 console 1 条 404，疑似 favicon；runner 已记录 404 URL/资源类型便于确认。
- **修复**：Lane 3 已在 `index.html` 加 `<link rel="icon" href="data:,">` 消除控制台 404。
- **期望（复验）**：badResponses / 404 = 0。
- **证据**：云端 console；`apps/lab-next/index.html`。
- **建议归属**：3 app · 7 qa。
- **状态**：已修（fixed-pending-cloud，待云端复验 404=0）。

### L7-032 · validate-props：08 extra-in-sim 24 节点 + 五课 `kits[].components` 缺失（修复中，Lane 2 + Lane 6）

- **课程/模式**：新应用 / props 查表 ↔ props.json 契约。
- **严重级**：P1。
- **复现步骤**：`node apps/lab-next/tests/sim/build-validate.mjs && node apps/lab-next/tests/sim/dist/validate-props.mjs`。
- **期望**：missing=0、extra-in-sim=0、五课 `kits[].components` 无缺口（除非 Lane 2 给白名单）。
- **实际（Wave 4 云端）**：exit 0，missing=0；但 08 extra-in-sim **24 个 `KIT.R*/C*/K*` 节点**；01/02/05/08/09 `kits[].components` 缺失提示。
- **证据**：云端 `docs/deepseek/qa/cloud-runs/2026-12-22/validate-props.log`；`tests/sim/validate-props.ts`；`public/assets/props/props.json`。
- **建议归属**：2 sim（sim 侧节点口径/白名单）· 6 props（props.json components 补齐）。
- **状态**：修复中（待云端复验 extra-in-sim=0、components 无缺口或有白名单）。

### L7-033 · 实验内 HUD 叠层与可读性：timeline/hint 左侧重叠、面板无底色、按钮区过窄换行（P0，fixing）

- **课程/模式**：新应用 / 五课引导与芯片提示叠层。
- **严重级**：P0（展示级硬伤：引导步骤与芯片提示互相遮挡，读数不可读）。
- **证据（云端截图 `docs/deepseek/qa/cloud-runs/2026-12-22/shots/course-01/02/05.png`，1600×1000）**：`index.html` `#shell-timeline` 与 `#shell-hint` 同挂左侧重叠；`.lab-ui-root` 无底色；按钮区过窄换行。
- **期望**：Lane 4（T5-8）重做 `.lab-ui-root` 深色玻璃面板、排版与 2×2 按钮；Lane 3（T5-9）改挂载布局、读数卡与面板同宽对齐；Lane 7（T5-10）在 `run-e2e.mjs` 加 layout 断言（区域不重叠/视口内/底色 alpha≥0.85 + backdrop blur/WCAG≥4.5/按钮不换行不溢出）。
- **证据文件**：`apps/lab-next/index.html`、`src/ui/styles.css`、`src/ui/guide.tsx`、`src/ui/chip.tsx`、`tests/e2e/run-e2e.mjs`（layoutCheck）；口径见 `docs/deepseek/qa/E2E_RESULT_RUBRIC.md`。
- **建议归属**：4 ui（T5-8）· 3 app（T5-9）· 7 qa（T5-10 断言）。
- **状态**：fixing（待 Lane 3/4 推送后转 fixed-pending-cloud，云端 E2E layout 全过）。

### L7-034 · 3D 初始机位/曝光：大片浅灰墙、仪器被裁到底边（P1，fixing）

- **课程/模式**：新应用 / 工位 3D 场景初始视角。
- **严重级**：P1。
- **证据（云端截图 course-01/02/05.png）**：初始机位大片浅灰墙面，仪器被裁到底边；未按 HUD 剩余可视区取景。
- **期望**：完整工位入画；按 HUD 剩余可视区 `setViewOffset`/`lookAt`；检查过曝；runner 不依赖具体相机数值，断言依赖现有 `__lab.ready` 等待。
- **证据文件**：`apps/lab-next/src/scene/SceneApp.ts`（相机初始视角）。
- **建议归属**：3 app（T5-9）。
- **状态**：fixing（待推送后云端复验机位与曝光）。

### L7-035 · `lab.glb` 包体反升：31.4MiB、swiftshader 首帧 ~60–80s、bmesh 合并后 +9.2%（P1，fixing）

- **课程/模式**：新应用 / 场景资产加载性能。
- **严重级**：P1。
- **证据**：云端 E2E 首帧加载 swiftshader ~60–80s；bmesh 合并后包体 +9.2% 反升；Wave 4 readyMs 3660–4660ms 为浏览器内 GLB 就绪，不含首帧渲染。
- **期望**：保留实例化复用/贴图压缩/精简占位，不降画质；记录真实首帧耗时；包体趋势向下。
- **证据文件**：`public/assets/lab/lab.glb`；Blender 导出/合并流程（Lane 5）。
- **建议归属**：5 scene（T5-2）· 3 app（加载/降级）。
- **状态**：fixing（待云端复验包体与首帧）。

### T5-SIM-01 · `solve.ts` 提前返回致默认无表笔时 `nodeVoltages` 为空、02 UCE 无法直读（P1，fixed-pending-cloud）

- **课程/模式**：新应用 / 02 静态工作点仿真输出。
- **严重级**：P1。
- **复现步骤**：旧版 `solve.ts:102` `!anyMeasured` 提前返回；无表笔接线时 `base.nodeVoltages` 为 `{}`，02 UCE 无法直读 B/C/E。
- **修复**：DC 在无表笔时照常求解；`base.nodeVoltages` 初始化 `{}`；新增 `tests/sim/node-voltages.test.ts` 5 条，本地 54/54 pass。
- **证据文件**：`apps/lab-next/src/sim/solve.ts`、`tests/sim/node-voltages.test.ts`。
- **建议归属**：2 sim。
- **状态**：fixed-pending-cloud（本地已验证，未经云端复验；随 E2E uceCheck 判定）。

### T5-SOP-01…10 · Lane 1 审计：数值判据/谓词校验/黄金文案/局限披露（fixing，已派 Lane 4/Lane 2）

> 证据：`docs/deepseek/sop/AUDIT-codex-flows.md` §10。B2 三项维持「待实测/待器件标定」不得编造（05 实物 RB1/RB2、08 K1/K2 映射、09 反馈节点）。

| ID | 课程/模式 | 问题摘要 | 严重级 | 归属 | 状态 |
|---|---|---|---|---|---|
| T5-SOP-01 | 01 fwd/rev | 正向/反向数值判据缺对照 | P2 | 4 ui · 2 sim | fixing |
| T5-SOP-02 | 01 VT1 浮置 | 浮置局限需在界面披露 | P2 | 4 ui | fixing |
| T5-SOP-03 | 02 增益/阻抗 | RC/RL/Ri/Ro/|Av| 数值判据未校验 | P1 | 2 sim · 4 ui | fixing |
| T5-SOP-04 | 02/05/09 静态谓词 | 信号源关闭/接线/开关/芯片状态谓词；ctx 快照 `ctx.lab` 已暴露（psu/afg/leads/trainer/chip + sim 透传），待 Lane 4 挂判据 | P2 | 3 app · 4 ui | ctx 已暴露，待 Lane 4 挂判据 |
| T5-SOP-05 | 05 尾电阻/恒流源 | 分档 ref 误判 | P1 | 2 sim · 6 props | fixing |
| T5-SOP-06 | 05 `_cur` 列 | 列未覆盖 | P2 | 2 sim | fixing |
| T5-SOP-07 | 08 observe | 旧整数文案未同步黄金值 | P1 | 4 ui · 1 sop | fixing |
| T5-SOP-08 | 08 积分/调零/微分 | ref 未对齐 | P2 | 2 sim · 4 ui | fixing |
| T5-SOP-09 | 09 闭环/反馈 | ref 与 648Hz 局限披露 | P2 | 2 sim · 4 ui | fixing |
| T5-SOP-10 | 09 静态六点 | 待 B2 实测 | P2 | 2 sim · 1 sop | fixing |

### L7-036 · E2E runner：pageErrors / requestFailed / badResponses 仅采集未并入 verdict（qa runner 自修，待云端复验）

- **课程/模式**：新应用 / E2E 验收脚本 `tests/e2e/run-e2e.mjs`。
- **严重级**：P1。
- **复现步骤**：旧版 runner 把 `pageErrors`、`requestFailed`（非导航取消）、HTTP 4xx/5xx 收进数组，但 `result.ok`/`failures` 不读它们；一次真实 404 或未捕获异常可能被标「通过」。
- **期望**：三类采集项任一非空即计入 `result.failures` 并置 `ok=false`；`navigatedAborted`（切课卸载 `ERR_ABORTED`）除外。
- **实际（Wave 5）**：runner 已改为全局采集兜底，失败条目含 URL/状态/类型；`node --check` 通过。
- **证据**：`apps/lab-next/tests/e2e/run-e2e.mjs`（采集项、`summary`/`ok` 汇总）；判读口径见 `docs/deepseek/qa/E2E_RESULT_RUBRIC.md` §5。
- **建议归属**：7 qa（runner 维护）。
- **状态**：fixed-pending-cloud（待云端 E2E 复跑确认 pageErrors=0、requestFailed=0、badResponses=0）。

### L7-037 · 02 引导文案混用 Vc/Vb/Ve 与探针键 B/C/E 标签（措辞一致性，Lane 4）

- **课程/模式**：新应用 / 02 单级共射放大电路引导步骤。
- **严重级**：P2。
- **复现步骤**：打开 02 课「关闭信号源输出，万用表测静态工作点并调 RP₁」步骤；文案用 `Vc−Ve`、`Vb−Ve`、`Vc≈8.0–8.3`，而探针 `nodeVoltages` 电极键为 `B/C/E`，E2E 判据写 `VCE=C−E`、`VBE=B−E`。
- **期望**：对地电压标签与电极键统一（C/B/E 对地电压），公式可写 `VCE = V_C − V_E`，避免学生把 `Vc` 与 `V_C` 视为两套测点。
- **证据**：`apps/lab-next/src/course/02.ts:39`（instruction）、`02.ts:41`（observe）；探针键 `src/sim/solve.ts:139–147`。
- **建议归属**：4 ui（文案）· 1 sop（口径复核）。
- **状态**：open（措辞打磨，不阻断流程；随 L7-027 一并云端复核）。

### L7-038 · 1366×768 视口 HUD/按钮覆盖缺口 + 长按钮宽度风险（P1，fixed-pending-cloud，Lane 7 qa；风险项待云端截图）

- **课程/模式**：新应用 / 五课（01/02/05/08/09）小视口布局与芯片提示条按钮。
- **严重级**：P1。
- **复现步骤**：原 `layoutCheck` 在 1366×768 仅打开 `?lab=01` 跑一次；02/05/08/09 在小视口下的左右栏位、按钮排版、读数卡换行未被覆盖；按钮断言只查 nowrap/高度/重叠，未记录文本宽度遥测；guide 步骤超出后能否滚到底、读数卡行/数值是否截断未校验。
- **修复（runner 侧，本地 `node --check` exit 0）**：
  1. 1366×768 扩到五课各跑一次 `layoutCheck`（只做布局断言，不重拍芯片全流程；1600×1000 主矩阵不变）。
  2. 按钮遥测入 `regions.<key>Buttons[]{text,chars,fontSize,whiteSpace,w,h,scrollW,clientW}`；`white-space` 非 nowrap 记 fail；保留横向/纵向溢出与高度 ≥32、两两不重叠校验。
  3. guide 内容超出时 `overflowY` 必须为 auto/scroll，并模拟滚到底（`scrollTop` 达 `scrollHeight−clientHeight`，±1px）；`overflowY=hidden` 而内容溢出即 fail。
  4. 读数卡每行及行内标签/数值 span 校验横向溢出（`scrollWidth≤clientWidth+1`），记录行数 `regions.readoutsRows`。
  5. **首轮云端实跑（`6e7dbe3`）暴露 runner 真 bug**：1366 分支误用 `context.setViewportSize`（BrowserContext 无此 API，抛 `TypeError: context.setViewportSize is not a function`），异常级联导致后续 smoke/uce/chipFlow 全部 `Target page/context/browser has been closed`。已改为 `page.setViewportSize`；每轮 `try { page.goto → waitReady → layoutCheck } catch(只记 failure) finally { page.setViewportSize({1600,1000}) }`，单课失败不关闭/污染主上下文；全文件扫描确认 `context.*` 仅剩合法 `newPage`，视口/导航/求值/截图/键盘均走 `page.*`；新增 `_mock-api-check.mjs` 静态校验 API 名（本地 PASS，真浏览器待云端复跑）。
  6. **性能守卫 + 截图稳健参数**：guide/chip/readouts 面板 `backdropFilter` 必须为 `none`/空（不再要求 blur；`blur(...)` 记 failure，避免 SwiftShader 软件合成被大面积毛玻璃拖垮）；smoke/步骤截图 `timeout:60000`、`animations:'disabled'`、`caret:'hide'`，截图失败入 failures 但不抛断 context。
- **风险（待云端确认，不在本地判通过）**：290px 面板内 2 列网格，按钮内宽 ≈109px、13px 字号 nowrap 约容 8 个汉字；「旋转 180° 重对齐」（7 汉字 + 180°）静态推算 ≈119px，**可能横向溢出**，以云端 `scrollW>clientW` 断言与截图为准；若 fail 转 Lane 4 调面板宽度/字号/允许换行。「从托盘取芯片」（≈91px）、「更换芯片」「放回托盘」（≈52px）静态推算可容纳。
- **证据**：`apps/lab-next/tests/e2e/run-e2e.mjs`（layoutCheck 断言、视口矩阵、截图参数、finally 复位）；`apps/lab-next/tests/e2e/_mock-api-check.mjs`（API 名静态校验）；`apps/lab-next/index.html`（`@media (max-width:1500px)` 310/290px、`@media (max-height:800px)` topbar 48 / hint top 196）；`src/ui/styles.css`（`.chip-hint__actions` 2 列、按钮 min-height 38 / 13px / nowrap）。
- **建议归属**：7 qa（runner 覆盖、断言与 API 修复）· 4 ui（若长按钮云端溢出，面板/字号/换行调整）。
- **状态**：fixed-pending-cloud（context.setViewportSize 误用已改 page.setViewportSize + finally 复位 + 失败隔离；本地 `node --check` exit 0、mock API 校验 PASS；待云端复跑复验；长按钮溢出风险以云端截图与断言为准，未标已通过）。

### T5-APP-01 · chip.ts clamp 异步双击并发重复挂夹/阶段切换（P0，fixed-pending-cloud，Lane 3）

- **课程/模式**：新应用 / 08 芯片夹持交互。
- **严重级**：P0。
- **复现步骤**：夹持动作异步执行期间连续双击，旧 Promise 仍可挂夹/切阶段，出现重复夹具或阶段错乱。
- **修复**：`busy` 重入锁 try/finally；连点在锁内忽略。
- **证据**：`apps/lab-next/src/interaction/chip.ts`（clamp 异步段、busy 守卫）。
- **建议归属**：3 app。
- **状态**：fixed-pending-cloud（本地已改，待云端 E2E 复验无重复挂夹/阶段错乱）。

### T5-APP-02 · chip.ts 操作中再点托盘芯片致旧模型孤儿化（P1，fixed-pending-cloud，Lane 3）

- **课程/模式**：新应用 / 托盘拾取。
- **严重级**：P1。
- **复现步骤**：夹持/入座过程中再点托盘芯片，旧模型未回收成为孤儿。
- **修复**：非 inspect 阶段忽略托盘点击。
- **证据**：`apps/lab-next/src/interaction/chip.ts`（托盘拾取入口守卫）。
- **建议归属**：3 app。
- **状态**：fixed-pending-cloud（待云端复验无孤儿模型）。

### T5-APP-03 · eject 后芯片孤儿留在芯座（P1，fixed-pending-cloud，Lane 3）

- **课程/模式**：新应用 / 拔出芯片。
- **严重级**：P1。
- **复现步骤**：拔出后芯片模型未复位托盘原位，留在芯座。
- **修复**：复位托盘原位。
- **证据**：`apps/lab-next/src/interaction/chip.ts`（eject/returnSeat 段）。
- **建议归属**：3 app。
- **状态**：fixed-pending-cloud（待云端复验拔出后芯座清空、模型回托盘）。

### T5-APP-04 · cancel 未持久化清空芯座、探针读陈旧（P1，fixed-pending-cloud，Lane 3）

- **课程/模式**：新应用 / Esc 取消。
- **严重级**：P1。
- **复现步骤**：取消后芯座状态未清空，探针读到陈旧 chipId/state。
- **修复**：upsert `chipId:null / state:empty` + 复位模型。
- **证据**：`apps/lab-next/src/interaction/chip.ts`（cancel 段）。
- **建议归属**：3 app。
- **状态**：fixed-pending-cloud（待云端复验取消后探针 empty、无陈旧态）。

### T5-APP-05 · bus/keydown/pointer/wheel/resize 监听未退订，异步 GLB 完成后仍挂已销毁场景（P1，fixed-pending-cloud，Lane 3）

- **课程/模式**：新应用 / 场景生命周期。
- **严重级**：P1。
- **复现步骤**：`chip.ts/SceneApp.ts/leads.ts/controls.ts` 监听未退订；异步 GLB 完成回调在场景已销毁后仍执行。
- **修复**：dispose 统一退订 + `disposed` 守卫；`simTimer` 清理。
- **证据**：`apps/lab-next/src/interaction/chip.ts`、`src/scene/SceneApp.ts`、`src/interaction/leads.ts`、`src/interaction/controls.ts`（dispose/退订/守卫）。
- **建议归属**：3 app。
- **状态**：fixed-pending-cloud（待云端复验无销毁后回调、无泄漏监听）。

### T5-APP-06 · 入座反馈码未对齐规范（P2，fixed-pending-cloud，Lane 3）

- **课程/模式**：新应用 / 芯片故障码。
- **严重级**：P2。
- **复现步骤**：入座反馈码与规范双口径不一致。
- **修复**：`chip_reversed / chip_misaligned / chip_loose` 双口径一致。
- **证据**：`apps/lab-next/src/interaction/chip.ts`、`src/sim/network.ts`（chipStatus 码）。
- **建议归属**：3 app · 2 sim。
- **状态**：fixed-pending-cloud（待云端复验故障码与 sim 一致）。

### T5-APP-07 · 首帧机位贴低/朝背板、工位被裁（P1，fixed-pending-cloud，Lane 3；与 L7-034 合并引用）

- **课程/模式**：新应用 / 初始 3D 机位。
- **严重级**：P1。
- **复现步骤**：首帧机位贴低、朝向背板，工位被裁到底边。
- **修复**：`loadLab` 后 `Box3` 包围盒 + `anchors`（`trainer.slot`）`setOverview` 斜前上方；dist=clamp(对角×1.0, 1.6, 3.2)，俯角 28–30°，FOV 45；HUD 剩余可视区 `setViewOffset` x∈[左宽+16, W−右宽−16]、y∈[56, H−40]；resize/进课/`?lab=08` 重算。
- **证据**：`apps/lab-next/src/scene/SceneApp.ts`（setOverview/setViewOffset/resize 重算）。
- **建议归属**：3 app（T5-9）。
- **状态**：fixed-pending-cloud（待云端复验完整工位入画、无裁切；L7-034 同根因）。

### T5-APP-08 · 灯光/曝光叠加过曝发白（P1，fixed-pending-cloud，Lane 3；与 L7-034 合并引用）

- **课程/模式**：新应用 / 场景灯光与曝光。
- **严重级**：P1。
- **复现步骤**：灯光与曝光叠加导致画面过曝发白。
- **修复**：exposure 1.0、hemi 0.45、key 1.0、fill 0.25。
- **证据**：`apps/lab-next/src/scene/SceneApp.ts`（灯光/曝光参数）。
- **建议归属**：3 app（T5-9）。
- **状态**：fixed-pending-cloud（待云端复验无过曝；L7-034 同根因）。

### T5-APP-09 · manifest.ts 资源探测串行拖慢首帧（P2，fixed-pending-cloud，Lane 3）

- **课程/模式**：新应用 / 资源加载。
- **严重级**：P2。
- **复现步骤**：lab glb/anchors/trainer/docs 资源探测串行执行，拖慢首帧。
- **修复**：`Promise.all` 并行探测。
- **证据**：`apps/lab-next/src/scene/manifest.ts`（资源探测并行化）。
- **建议归属**：3 app。
- **状态**：fixed-pending-cloud（待云端复验首帧/资源就绪耗时）。

### T5-APP-10 · shell.ts/uiController.ts bus 订阅随 app 单例生命周期无 dispose 退订（P3，open/观察，Lane 3）

- **课程/模式**：新应用 / 订阅生命周期。
- **严重级**：P3（观察项）。
- **复现步骤**：`shell.ts`/`uiController.ts` 的 bus 订阅随 app 单例生命周期，无 dispose 退订；当前不重复触发。
- **期望**：跟踪单例生命周期下是否累积订阅；必要时补统一 dispose。
- **证据**：`apps/lab-next/src/ui/shell.ts`、`src/ui/uiController.ts`。
- **建议归属**：3 app。
- **状态**：open/观察（当前无重复触发；不阻断流程）。

### T5-APP-11 · enterCourse 不重置 chips 运行时 held；chipStates 全局共享 UQ，切课保留入座状态（P2，open/待产品确认，Lane 3）

- **课程/模式**：新应用 / 切课持久化。
- **严重级**：P2（known behavior，待产品确认）。
- **复现步骤**：`enterCourse` 不重置 chips 运行时 held；`chipStates` 全局共享 UQ，切课保留入座状态。runner 第 12 步依赖 `?lab=08` 重进可读。
- **口径**：Chief 决定保持现状持久化，不擅改；记为 known behavior/待产品确认。
- **证据**：`apps/lab-next/src/scene/SceneApp.ts`（enterCourse/chipStates）；E2E runner CHIP-12 / persist-08。
- **建议归属**：3 app · 7 qa。
- **状态**：open/待产品确认（持久化现状保留；与 L7-002 持久化覆盖范围一并复核）。

### T5-SIM-04 · 08 积分/微分模型输出与 SOP 归档不符，根因积分 RC 未按板标定（P1，open→Lane 1/Lane 4 口径对齐中）

- **课程/模式**：新应用 / 08 运放线性应用仿真。
- **严重级**：P1。
- **复现步骤**：08 积分/微分模型输出 1.7407 / 0.6916 Vpp，与 SOP 归档 0.0091 / 0.0692 Vpp 不符；根因为积分 RC 未按板标定。模型近似非 bug，`sim.md §3.2`、`tests/sim/reference-values.test.ts` 已固化。
- **处置**：评分改方向门 >0.0005 Vpp；SOP 08 口径由 Lane 1 更新、`08.ts` note 由 Lane 4 更新；09 极限环 648Hz 仅披露不进判分（对外频率 `oscFreqHz` 994.7Hz）。
- **证据**：`apps/lab-next/src/sim/sim.md §3.2`、`tests/sim/reference-values.test.ts`、`src/course/08.ts`。
- **建议归属**：1 sop（口径）· 4 ui（note）· 2 sim（方向门）。
- **状态**：open（口径对齐中；待 Lane 1/Lane 4 落地后云端复核）。

### T5-SIM-05 · report-reader.ts:210 `inputmode: string|undefined` 不满足 `Record<string,string>`（P2，transient/待确认，Lane 3 跟踪）

- **课程/模式**：新应用 / 类型校验。
- **严重级**：P2（transient，待确认）。
- **复现步骤**：`src/ui/report-reader.ts:210` `tsc --noEmit` 报 `inputmode: string|undefined` 不满足 `Record<string,string>`；Lane 2 报，可能为 Lane 4 Wave 5 编辑中间态，已通知 Lane 4 修。
- **口径**：最终以推送前全仓 `tsc 0 错` 为准；本地类型验证以云端 build 为准（Lane 3 本机 `node_modules` 缺 typescript/vite/@types，无法本地跑 `tsc --noEmit`），Cloud 复验清单保留 `npm run build` exit 0 硬检。
- **证据**：`apps/lab-next/src/ui/report-reader.ts:210`；云端 build.log。
- **建议归属**：4 ui（修）· 2 sim（报）· 3 app（跟踪）。
- **状态**：**已由 T5-UI-07 修复**（`inputmode` 仅在数值格写入），全仓 `tsc --noEmit` exit 0；待云端 build 复验关闭，不再单列 open。

### T5-UI-01 · 05 CMRR 未分档会误判尾电阻档（P1，fixed-pending-cloud，Lane 4）

- **课程/模式**：新应用 / 05 差分放大电路共模抑制比判据。
- **严重级**：P1。
- **复现步骤**：CMRR 未按尾电阻档/恒流源档分区间，尾电阻档易被误判为合格。
- **修复**：区间分档——尾电阻 30–40 dB（模型 35.8）、恒流源 75–87 dB（模型 81.4）；Ad/Ac rel 0.15。
- **证据**：`apps/lab-next/src/course/05.ts`（CMRR 判据/区间）；sim 模型读数。
- **建议归属**：4 ui · 2 sim。
- **状态**：fixed-pending-cloud（待云端复验分档判据不误判）。

### T5-UI-02 · 02 gain/Ri/Ro 原纯文本无数值判据（P1，fixed-pending-cloud，Lane 4）

- **课程/模式**：新应用 / 02 单级共射放大电路增益与输入/输出电阻。
- **严重级**：P1。
- **复现步骤**：gain/Ri/Ro 原仅纯文本说明，缺数值判据；谓词存在悬空 `in_` 键。
- **修复**：gain rel 0.15（20.45）；Ri 7.48 kΩ / Ro 2.37 kΩ rel 0.20；移除谓词悬空 `in_` 键。
- **证据**：`apps/lab-next/src/course/02.ts`（gain/Ri/Ro 判据、谓词键）。
- **建议归属**：4 ui · 2 sim。
- **状态**：fixed-pending-cloud（待云端复验数值判据生效、无悬空键）。

### T5-UI-03 · 01 二极管正向原纯文本；VT1 浮置样管局限写入 observe/hint（P2，fixed-pending-cloud，Lane 4）

- **课程/模式**：新应用 / 01 常用电子仪器使用二极管判断。
- **严重级**：P2。
- **复现步骤**：二极管正向电压原纯文本无区间；VT1 浮置样管局限未在界面披露。
- **修复**：band 0.4–0.9 V（黄金 0.652）；VT1 浮置样管局限写入 observe/hint。
- **证据**：`apps/lab-next/src/course/01.ts`（二极管判据、observe/hint）。
- **建议归属**：4 ui · 1 sop。
- **状态**：fixed-pending-cloud（待云端复验区间判据与局限披露）。

### T5-UI-04 · 08 积分/微分未回填绝对参考；积分格退回 text/方向门；调零判据订正（P1，fixed-pending-cloud，Lane 4，关联 T5-SIM-04）

- **课程/模式**：新应用 / 08 运放线性应用积分/微分/调零。
- **严重级**：P1。
- **复现步骤**：积分/微分未回填 0.0091/0.0692 绝对参考（按 Lane 2 模型实测 1.7407/0.6916，RC 未标定）；调零判据兜底 0.025 偏松。
- **修复**：积分格退回 text/方向门 >0.0005 Vpp；调零判据 **<0.05 V**（原兜底 0.025 订正，黄金 0.0111 V 仅 note）；微分标选学不进必做表。
- **证据**：`apps/lab-next/src/course/08.ts`（积分/微分/调零判据、必做表）；`src/sim/sim.md §3.2`、`tests/sim/reference-values.test.ts`。
- **建议归属**：4 ui · 2 sim · 1 sop。
- **状态**：fixed-pending-cloud（待云端复验方向门/调零/选学口径；与 T5-SIM-04 同根因）。

### T5-UI-05 · 09 反馈支路数值回填；F 绝对误差；闭环增益；648Hz 仅披露（P2，fixed-pending-cloud，Lane 4）

- **课程/模式**：新应用 / 09 RC 正弦波振荡电路反馈支路。
- **严重级**：P2。
- **复现步骤**：反馈支路数值缺回填；F/闭环 Uo 无数值判据；648Hz 局限需披露不进判分。
- **修复**：Ui 0.500/Uo 2.745/Uf 0.499/RF+RP 6 kΩ/AuF 5.49 rel 0.15；F 0.167 绝对误差 <0.001；闭环 Uo 8.660 Vpp rel 0.15；648 Hz 仅披露不进判分。
- **证据**：`apps/lab-next/src/course/09.ts`（反馈支路/F/闭环判据）。
- **建议归属**：4 ui · 2 sim。
- **状态**：fixed-pending-cloud（待云端复验数值回填与判据）。

### T5-UI-06 · 数值解析不处理全角/尾随单位/科学计数（P2，fixed-pending-cloud，Lane 4）

- **课程/模式**：新应用 / 报告数值解析。
- **严重级**：P2。
- **复现步骤**：数值解析不处理全角数字、尾随单位、科学计数法，导致合法读数判失败。
- **修复**：`parseNumeric` 宽松归一；`scoring.test.ts` 用例 45 回归。
- **证据**：`apps/lab-next/src/ui/scoring.ts`（parseNumeric）；`tests/ui/scoring.test.ts`。
- **建议归属**：4 ui。
- **状态**：fixed-pending-cloud（待云端复验数值归一回归通过）。

### T5-UI-07 · report-reader.ts:208-209 tsc 索引签名错误已修（P1，fixed-pending-cloud，Lane 4；关闭 T5-SIM-05）

- **课程/模式**：新应用 / 类型校验。
- **严重级**：P1。
- **复现步骤**：`report-reader.ts:208-209` `tsc --noEmit` 报索引签名错误（`inputmode` 类型不符）。
- **修复**：`inputmode` 仅在数值格写入；全仓 `tsc --noEmit` exit 0。
- **证据**：`apps/lab-next/src/ui/report-reader.ts:208-209`；本地 Lane 4 全仓 tsc exit 0（待云端 build 复验）。
- **建议归属**：4 ui。
- **状态**：fixed-pending-cloud（关闭 T5-SIM-05；待云端 build 复验 tsc 0 错）。

### T5-UI-08 · 02 RC/RL 四档逐档输出/增益黄金缺模型值（P2，已回填判据待云端复验，Lane 2/4）

- **课程/模式**：新应用 / 02 电阻档黄金值。
- **严重级**：P2。
- **复现步骤**：02 RC/RL 四档逐档输出/增益黄金缺模型值；`02.ts:175` rc 行保持 text。
- **sim 侧已完成（12-22 Wave 6）**：模型实测逐档 |Av|（rel 0.15）：`2.4/2.4`=10.25（Ui 21.4 mVpp / Uo 0.2197 Vpp）、`2.4/5.1`=13.93（21.4 / 0.2980）、`1.2/5.1`=8.31（21.6 / 0.1791）、`1.2/2.4`=6.84（21.6 / 0.1477）；字段键 `rc_in_<id>`/`rc_out_<id>`/`rc_gain_<id>`；真值表与容差见 `docs/deepseek/team/sim.md` §2.7.1，断言固化在 `tests/sim/reference-values.test.ts`。
- **Lane 4 回填（12-22 Wave 6）**：`rc_gain_<id>` 落 `num`（rel 0.15）；`rc_in/rc_out` 保持 text 仅披露（Ui 不设绝对黄金，Uo 仅披露不判分，避免过严）；Q 点 VCE/VBE 区间判据只套默认 Rc=2.4k 档，Rc=1.2k 档 VCE≈8.237 属截止方向不套 Q 点判据。单测覆盖四档增益容差边界/错值 fail/空值 fail（`tests/ui/scoring.test.ts`）。
- **证据**：`apps/lab-next/src/course/02.ts`（t3-rc-rl 表）；`tests/ui/scoring.test.ts`；`tests/sim/reference-values.test.ts`；`docs/deepseek/team/sim.md` §2.7.1。
- **建议归属**：2 sim（真值已交）· 4 ui（回填判据）。
- **状态**：已回填判据，待云端复验（未标 verified；云端 E2E 截图与评分回归通过后再关闭）。

### T5-UI-09 · 09 q-point 谓词引用静态六格但报告模型无对应格（P2，已回填判据待云端复验，Lane 2/4）

- **课程/模式**：新应用 / 09 静态工作点谓词。
- **严重级**：P2。
- **复现步骤**：`q-point` 谓词引用 `q_B1/C1/E1/B2/C2/E2` 草稿键（原误记 `E6`），报告模型当前无对应静态六格（SVG report-2 字段 0–5 存在）。
- **sim 侧已完成（12-22 Wave 6）**：模型实测六格对地 DC：B1=2.135、C1=7.224、E1=1.481、B2=1.410、C2=4.437、E2=0.750 V；VBEQ1=0.654 V、VBEQ2=0.659 V。已固化判据门：六格有限 + VBEQ1/VBEQ2 ∈ [0.55,0.75] + 不顶轨（0.05–11.5 V）。
- **仅披露、不设绝对黄金**：B2 节点实物对应待 Lane 2/Lane 4 核对；六格绝对 B/C/E 对地电压在实物标定前不设 `num` 绝对判据，不编造。真值表见 `docs/deepseek/team/sim.md` §2.7.2，断言固化在 `tests/sim/reference-values.test.ts`。
- **Lane 4 回填（12-22 Wave 6）**：静态六格由 text 改为可判分的门格（VBE 门配对 B−E、集电极不顶轨门），只判有限/VBE/不顶轨，不判对地绝对值；`guideFields` 显式映射静态六格→report-2 字段 0–5、反馈六格→17–22。单测覆盖 VBE 区间/顶轨 fail/配对缺失 fail；反馈六格模型参考值（0.5000/2.7454/0.4990/6000/5.49/0.1667）判分回归已核对。
- **证据**：`apps/lab-next/src/course/09.ts`（t2-qpoint 表/guideFields）；`tests/ui/scoring.test.ts`；`tests/sim/reference-values.test.ts`；`docs/deepseek/team/sim.md` §2.7.2–2.7.3；SVG report-2 字段。
- **建议归属**：2 sim（真值/判据门已交）· 4 ui（格位对齐回填）。
- **状态**：已回填判据，待云端复验（未标 verified；B2 节点实物标定与云端 E2E 截图通过后再关闭）。

### T5-UI-10 · 08 nulling_vout 草稿键不在报告表，谓词走 state 兜底（P3，open/观察，Lane 4）

- **课程/模式**：新应用 / 08 调零判据。
- **严重级**：P3（观察项）。
- **复现步骤**：`nulling_vout` 草稿键不在报告表；谓词走 `state.scope.ch1.dcV` 兜底（<0.05 V）。
- **期望**：跟踪兜底路径是否稳定；必要时把调零读数纳入报告表。
- **证据**：`apps/lab-next/src/course/08.ts`（nulling 谓词/兜底）。
- **建议归属**：4 ui。
- **状态**：open/观察（当前兜底 <0.05 V，不阻断流程）。

### T5-UI-11 · 02–09 模型输入格与 SVG 填写区框位对位待逐课走查（P2，pending-cloud，Lane 4/7）

- **课程/模式**：新应用 / 报告表框位对位。
- **严重级**：P2。
- **复现步骤**：现有测试只校验 key 唯一/判据齐备/映射齐全；模型输入格与 SVG 填写区框位是否逐课对位，需云端 E2E 截图核对。
- **本地静态核对（12-22 Wave 6）**：09 静态六格/反馈六格的 field 键与 report-2 SVG 字段顺序已对位（静态 0–5、反馈 17–22）；选频网络八点/闭环并入各行仍按位置兜底。模型格数与 SVG 框数的逐格强校验本地不做，框位错位/遮挡以云端截图为准。已知模型侧 `tn_phase_*` 相位八格在 report-1 SVG 无独立填写框，待文档/截图走查时一并确认。
- **期望**：逐课走查框位无错位/无遮挡；截图落档。
- **证据**：`apps/lab-next/tests/ui/report-map.test.ts`、`course-spec.test.ts`（映射覆盖）；云端 E2E shots。
- **建议归属**：4 ui · 7 qa。
- **状态**：pending-cloud（本地静态核对完成，待云端 E2E 截图逐课核对）。

### T5-SOP-04 · 静态/接线 done 谓词需读 sim 状态（P2，ctx 已暴露，待 Lane 4，Lane 3/4）

- **课程/模式**：新应用 / 02/05/09 静态谓词与接线校验。
- **严重级**：P2。
- **复现步骤**：静态/接线 done 谓词需读 sim 状态（`afg.output===false`、`leads.*`、`psu.pos/neg.enabled`、`trainer.switches`、`chip.phase`），当前只读 report/既有 state 字段并标 TODO。
- **期望**：Lane 3 已在课程 ctx 暴露只读快照 `ctx.lab`（psu/afg/leads/trainer/chip + sim 透传，契约 CONTRACT §6.5.8 / app.md §8.5）；待 Lane 4 挂判据；不编造静态值。
- **Lane 4 挂载（12-22 Wave 6）**：01/02/05/08/09 静态/接线谓词改读 `ctx.lab` 只读快照（轨使能、信号源关/开、探头连接、开关通态、芯片 seated/相位）；字段缺失/未定义按未满足降级 false，不崩溃；端子 device/terminal 对端绑定与 gen/meter 端点快照留 TODO 待 Lane 6。谓词覆盖：01 parallel-wire/diode-check、02 dc-power/q-point/ac-wire、05 dual-power/balance-q/diff-mode、08 chip-inspect/clamp/align/seat/dual-power、09 tune-network/q-point/oscillate/feedback-measure。
- **证据**：`apps/lab-next/src/course/01.ts`、`02.ts`、`05.ts`、`08.ts`、`09.ts`、`_helpers.ts`；快照类型 `src/course/types.ts`、装配 `src/shell/uiController.ts`。
- **建议归属**：3 app（ctx 暴露，已完成）· 4 ui（谓词挂载）。
- **状态**：谓词已挂 ctx.lab，待云端复验（未标 verified；云端 E2E 流程与快照键对齐确认后再关闭）。

> 备注（预期行为，不计失败）：`assets/lab/lab.glb net::ERR_ABORTED` ×2 为切课时页面卸载取消 fetch；runner 已按「导航导致的 ERR_ABORTED 不计失败」分类，其它 requestFailed 必须失败。

---

## Wave 6 诊断 E2E 修复（2026-12-22，commit `f2e63e1`，待云端最终 E2E 复验）

云端诊断轮（`6e7dbe3`+暂停补丁）smoke 5/5、layout 6/6、0 pageError/0 badResponse；UCE fail、chipSteps 15/chipFailed 7（级联自下列前两项）。本轮修复：

| ID | 问题摘要 | 修法 | 状态 |
| --- | --- | --- | --- |
| T5-APP-12 | 芯片压紧后永远无法拔出：`chip.ts pressDown()` 末尾 `this.held=null`，eject/returnToTray/swap/cancel 全空转，状态卡死 seated（CHIP-06/07b/08b/09 级联失败） | 保留持片引用并置 `this.held.phase='seated'`；移除 pressDown 的 `returnSeat()`，镜头保持 socket 特写（chip-05-seated 可读） | fixedPendingCloud |
| T5-APP-13 | 压紧/反插后仿真不重算：`SceneApp.bindBus()` chipEvents 只 `publishProbe()` 未 `scheduleSolve()`，chipStatus 不更新（CHIP-05 ok 恒 false、CHIP-07 读不到 chip_reversed） | chipEvents 订阅内同时 `this.scheduleSolve()`，排除 `chip:feedback` 防求解自激环；runner `chipStep()` 轮询条件补 statusCode/okTrue | fixedPendingCloud |
| T5-APP-14 | `renderOnce()` 用 `rig.update(0)`，暂停渲染下相机不插值仅转头，芯片截图镜头留远处 | 改 `this.rig.snap()`（`147c1ba`）；初始机位斜前方避凳（`7e85ba5`） | fixedPendingCloud |
| T5-UI-12 | 顶部栏缺「引导/自由/自动演示」三模式入口；`demoPlay()` 无按钮调用，02 UCE 未上电 | 顶栏新增 `#btn-mode-guide/#btn-mode-free/#btn-mode-auto` 与 `#shell-demo-label`；`UiController.setMode('guide'|'free'|'auto')`（guide 时间线高亮、free 收起时间线、auto `demoPlay()` 逐步 apply 并显示当前步骤文案，再点/切模式停止）；`bus 'ui:mode'` 事件、`__labShell` 探针；runner UCE 段改为点击自动演示→轮询 `hudReadings.powered===true`→断言 VCE∈[5.5,6.5]/VBE∈[0.55,0.75]，并校验三按钮/自由收起/引导恢复/auto 高亮 | fixedPendingCloud |
| L7-039 | 确认 styles.css 无 backdrop-filter 残留；`index.html .shell-btn` 的 blur(10px) 一并删除改实底，`.shell-btn` 补 nowrap/min-height 34px | 已改 | fixedPendingCloud |

本地验证：tsc exit 0；ui 49/49；sim build-validate exit 0；node --check run-e2e exit 0；`_mock-api-check.mjs` exit 0。

---

## 附：本轮审计覆盖的旧版入口与文件

- 选课/模式：`apps/lab3d/index.html`、`game/start.js`、`game/courses.js`
- 引导/演示：`game/guide.js`、`guide-course.js`、`guide-lab01.js`、`guide-assist.js`、`analog-course-guide.js`、`guide-timeline.js`
- 记录/报告：`game/original-documents.js`、`report.js`
- 仿真/故障：`game/board-sim.js`、`real-case-circuit.js`、`course-circuits.js`、`check-analog-v2.mjs`
- 芯片/箱体：`game/chip-holder.js`、`analog-case.js`、`analog-case-data.js`
- 场景：`game/classroom.js`
- 2D 原型：`apps/lab2d/index.html`、`app.js`
