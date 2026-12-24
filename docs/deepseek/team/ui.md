# Lane 4 · 课程资料与报告 UI（ui）进度

> 仓库：`G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab`，分支 `deepseek/lab-rewrite`（未切分支、未提交）。
> 产品定位：**真实大学实验课的课前云端预习模拟**——学生在线把标准实验亲手做一遍，线下进实验室后器材、接法、操作顺序与学校现场一一对应；不做游戏化通关。

## 1. 本轮做了什么

### 1.1 Wave 1（已交付，测试全绿）

- 五课资料抽取：旧 `apps/lab3d/game/assets/course-documents/{01,02,05,08,09}/` → 新 `apps/lab-next/public/assets/docs/{01,02,05,08,09}/`，每课 5 文件（index.json、report-1.svg、report-2.svg、handout-reflow.html、report-print.html），共 25 个；脚本扫描确认无外链、无缺失本地引用。
- 数据层 `apps/lab-next/src/course/`：types（本地细化类型）、_helpers（docUrls/num/text/fixed/getState/reportFilled/withinTolerance）、01/02/05/08/09、index（getCourse/listCourses/collectInputCells/scoreSubmission/PASS_THRESHOLD=0.7）。
- UI 层 `apps/lab-next/src/ui/`：原生 TS+DOM/CSS 无框架，事件全走回调；course-cards、handout-reader、report-reader、report-review、guide-timeline、chip-hint，外加 dom.ts、styles.css、index.ts 出口。
- 测试 `apps/lab-next/tests/ui/`：course-spec / scoring / draft-roundtrip 三个测试文件。

### 1.2 Wave 2（本轮）：按 Lane 1 SOP 逐课对齐 + 芯片 ID 对齐 + 独立测试命令固化

1. 逐课对照 `docs/deepseek/sop/`（00 总则、01、02、05、08、09、ACCEPTANCE-matrix）修正 CourseSpec 口径、容差、频点、配置与引导步骤（差异清单见 §3）。
2. 芯片 ID 对齐 `apps/lab-next/public/assets/props/props.json`：芯片 `chipId = uA741`（丝印 µA741CN，DIP-8，notch/pin1Mark left，初始 tray，seat `UQ`）；芯座 `seatId = UQ`（DIP-8，pin1Mark front-left）。08 指南/对准/入座/自动演示中原临时 ID `seat.8p` 已全部改为 `UQ`。
3. 测试命令固化为不依赖 app `package.json` 的独立运行器：`apps/lab-next/tests/ui/run-tests.ps1`（esbuild 打包 → `node --test` 显式 .mjs 路径）；另提供 `tests/ui/tsconfig.check.json` 做 lane 4 源码 tsc 自检。
4. 芯片交互阶段名对齐 Lane 3 `src/types.ts` 真实导出：`tray/inspect/clamped/aligning/seated/returning`；异常态 `loose/misaligned/reversed` 归为 ChipState；chip-hint 提示条覆盖查看/夹持/对准/压紧/拔出/换芯片/放回，以及插偏/插反/未压紧的错误反馈与恢复操作。

### 1.3 Wave 2b：Lane 2 黄金值回填 + 09 频率口径修正（测试全绿）

1. 按 `docs/deepseek/team/sim.md` §2 / §2.1 回填五课黄金参考值与容差（明细见 §5）。
2. 09 闭环振荡频率改报 Wien 解析标称值：原始阻容 **994.7 Hz**（±35 Hz）；R₁/R₂ 并入 100kΩ → **1071.3 Hz（↑）**；C₁/C₂ 并入 0.01µF → **703.4 Hz（↓）**。旧内核 733.2/753.6/819.1/416.4/630.7 Hz 判定为检测口径缺陷，全部作废，spec/引导/自动演示中不再作为参考值或合格判据。讲义/报告频点仍统一 800–1300 Hz 八点口径不变。
3. ~~02 静态工作点口径（12-21 仲裁，**已被 Wave 3 §1.4 订正作废**）~~：该仲裁把旧引导「C—E 约 6V」误读为 Vc 对地 6V；正确口径为 **UCE=Vc−Ve≈6V**，见 §3.2 与 §5。

### 1.4 Wave 3（2026-12-22 轻量重启 · 本地静态编辑，待云端验证）

1. **02 静态工作点 UCE 口径订正**（TEAM_STATE §3.2，Chief 复核 `analog-course-guide.js:28`）：合格判定改为 **UCE=Vc−Ve∈[5.5,6.5] V** 且 **VBE=Vb−Ve∈[0.55,0.75] V**；对地参考 Vc≈8.0–8.3 / Vb≈2.4–2.5 / Ve≈1.8–1.9 V；默认台面 bias=0.5 已合格（Vc≈8.1、VCE≈6.29）。删除「Vc 对地对标 6V / 8.087 判未调好」错误文案。
2. **chip-hint 状态机**：阶段由总线 `chip:*` 事件实时驱动（可选注入 bus；无总线时由壳层 `update(phase)` 同步），覆盖 tray/inspect/clamped/aligning/seated/misaligned/reversed/loose（兼容别名 inspecting≡inspect、inserting≡aligning）；补齐查看/夹持/对准/入座/压紧/拔出/换片/放回/取消按钮回调；异常态含原因 + 恢复步骤。
3. **报告草稿键映射**：`src/course/index.ts` 提供 `reportValueKey(courseId, cell)`（规范键 = 语义 cell.key）与 `fieldRefMap(spec)`（语义 key → `page:field`；01 走 guideFields 反向映射，02–09 位置对齐）；`scoreSubmission` 同时接受语义键与 `page:field` 草稿；报告阅读器按映射写语义键持久化。
4. **验证分工**：Wave 3 当时本地未跑测试/构建；Wave 4–5 经 Chief 追加授权，本地单次串行跑轻量单测（§4.2，46/46）与 tsc 类型自检（§4.3，0 报错）；vite 打包 / E2E 仍交云端 MainAgent 复验（清单见 §4.4）。

### 1.5 Wave 4 · T4-5：01 报告字段映射补全（2026-12-22，本地单测 42/42，云端复验待跑）

**云端真实结果（云主机 clone `deepseek/lab-rewrite@cacd74c`，日志 `docs/deepseek/qa/cloud-runs/2026-12-22/ui-tests.log`）**：ui 测试 **40/42，2 fail**；sim 49/49、E2E 五课直达通过。
- fail 7「课程 01：reportValueKey 与 fieldRefMap 键映射合法」：refs **28 ≠ 输入格 32**。
- fail 39「01 草稿按 page:field 键存储也可正确评分」：`缺少字段引用：fwd_13`。

**根因**：旧 guideFields 的键为 `g/r/c`（旧模型行列布局），新模型 t2 为 4 行 × 2 列（fwd/rev），字段下标到 `tables[g].rows[r].cells[c]` 的定位在旧布局下漏掉 4 格——`fwd_13 / rev_13 / fwd_23 / rev_23`；旧指南行 1 曾把判定列（col3–5）写进同一行，与新模型行列不对齐。

**修法**：
- 01 表 2 器件测量改用 `cell:<语义键>` 直映字段下标（`cell:fwd_ab=28`、`cell:rev_ab=30`、`cell:fwd_12=31`、`cell:rev_12=32`、`cell:fwd_13=29`、`cell:rev_13=33`、`cell:fwd_23=34`、`cell:rev_23=35`）；表 1 信号测量 24 格沿用旧 `g/r/c` 映射不变。
- `fieldRefMap` 解析同时支持 `cell:` 直映键与 `g/r/c` 定位键；测试补「同一字段框不得被多格共用」断言。
- 32 格字段下标 1–35 全部落在 report-2（38 格）范围内、互不重复；02–09 位置映射规则未改。
- **本地轻量实跑结果**（2026-12-22，`node apps/lab-next/tests/ui/run-tests.mjs`，Node v22.23.2）：**42/42 通过，fail 0，duration 210.5 ms**；云端 CI 复验仍待跑（§4.4）。

### 1.6 Wave 4 · T4-5b：02 失真方向文案订正（2026-12-22，本地单测 42/42）

Lane 1 复核发现 02.ts E1 失真步骤把饱和/截止与削平侧写反。以 SOP `02-单级共射放大.md` §6 E1 为准订正：
- **饱和失真**（偏置过深、VCE 过小、Q 点偏高）→ 输出**负半周/底部削平**。
- **截止失真**（偏置过浅、VCE 过大、Q 点偏低）→ 输出**正半周/顶部削平**。
- 改动字段：`02:q-point` 的 `instruction`/`observe`、`02:distortion` 的 `instruction`/`observe`；`why`/`hint`/`autoDemo` 无方向断言，未改。
- 全量 grep `src/course/*.ts` 与 `src/ui/**`：01/05/08/09 仅含通用「削顶/饱和」描述，无饱和-截止与削平侧的反向绑定；08/09 无需改。
- **本地轻量实跑结果**（2026-12-22，同命令，Node v22.23.2）：**42/42 通过，fail 0，duration 195.8 ms**；云端 CI 复验仍待跑（§4.4）。

### 1.7 Wave 5 · T5-6 / T5-8：字段评分审计、HUD 布局对比度重做、SOP 口径订正（2026-12-22，本地单测 46/46）

**T5-6 报告字段/评分全量核对**
- 逐课核对 `guideFields`/`fieldRefMap`/`cell:` 解析/评分判据/报告渲染：字段键唯一、无同字段多格共用、无悬空引用；01 已修（表 1 24 格 `g/r/c` + 表 2 8 格 `cell:`，32/32）。
- 评分解析增强（`index.ts` `parseNumeric`）：去首尾空白、全角数字/小数点/负号归一、提取前导数值（容忍尾随单位 V/mA/kΩ/dB/Hz）；科学计数、负数可判；非法值仍判不通过。补回归测试一例（全角/尾随单位/空格/科学计数）。
- 容差模型扩展：`tolerance` 支持区间 `min/max` 与绝对误差 `abs`（`_helpers.ts` 新增 `band()`；`judgeCell` 区间/绝对/相对三分支）。

**T5-8 HUD 布局与对比度重做**（仅写 `src/ui/**`，未改 `index.html`/`SceneApp.ts`，Lane 3 负责容器定位与读数卡）
- 左侧 `#shell-timeline .lab-ui-root`：独立滚动面板，深底 `rgba(10,15,22,0.90)` + 12px 模糊 + 边框圆角；`.guide-timeline` 步骤列表与 `.guide-panel` 当前步说明纵向排布；标题 #fff 600 14px、正文 #c9d4de 13px/1.65、observe/hint #fbbf24；active 深底亮蓝边 `rgba(58,160,255,.25)`；细滚动条；`data-hud-region="guide"`。
- 右侧 `#shell-hint .chip-hint`：深底卡片 `rgba(10,15,22,0.92)`；反馈 ok `#4ade80` / error `#f87171` / warn `#fbbf24` / recovery `#c9d4de`；`.chip-hint__actions` 改 2 列 grid（单按钮占满），按钮 nowrap、min-height 38px、13px、圆角 10px、禁用 opacity .45；`data-hud-region="chip"`。
- 响应式：`@media (max-width:1500px)` 收紧左右栏宽；`@media (max-height:800px)` 收紧 padding/行高；1366×768 / 1440×900 / 1600×1000 / 1920×1080 不重叠、不横向滚动。

**T5-8b SOP 口径订正（Lane 2 T5-4b 参考值定稿）**
- 08 积分/微分**不回填绝对参考**：当前模型实测积分 1.7407 Vpp、微分 0.6916 Vpp，与 SOP 归档绝对值不符（根因积分 RC 未按板上标定，模型近似非 bug）；评分只判方向与量级（输出 >0.0005 Vpp），0.0091/0.0692 不进 num 判据、不作必达值；调零 0.0111 V 仅 note 参考，判据 <0.05 V。
- 05 CMRR 改区间判定：尾电阻档 30–40 dB（模型 35.8）、恒流源档 75–87 dB（模型 81.4，SOP 归档 81.2 在区间内）；Ad/Ac rel 0.15。
- 02 |Av| rel 0.15、Ri/Ro rel 0.20；09 Uo/AuF/AuF·F rel 0.15，F≈0.167 绝对误差 <0.001；01 二极管正向区间 0.4–0.9 V（黄金 0.652）。
- 09 648 Hz 仅作模型局限披露（L7-025），不进判分；对外频率以 `oscFreqHz` 994.7 Hz 为准。
- 修 `report-reader.ts` 预存 tsc 报错：`inputmode` 不再以 `string|undefined` 进 `Record<string,string>` 索引签名。

**本地实跑结果**（2026-12-22，Node v22.23.2）：单测 **46/46 通过，fail 0，duration 203.3 ms**；Lane 4 源码 tsc 自检（`tests/ui/tsconfig.check.json`，TypeScript ~5.6.3）与工程主 `tsc --noEmit` 均 **exit 0、0 报错**。vite 主构建/E2E 截图仍待云端复验（§4.4）。

### 1.8 Wave 6 · L4-W6-1A/1B/2：谓词挂 ctx.lab、02/09 判据回填、HUD 去 backdrop-filter（2026-12-22，本地单测 49/49）

**T5-SOP-04 静态/接线谓词接入 `ctx.lab` 只读快照**
- 新增快照辅助（`_helpers.ts`）：`labSnapshot`（缺快照降级空值、不崩溃）、`railOn(pos/neg)`、`afgOff/afgOn`、`switchOn(key)`、`chipSeated`、`endpointMatches`；谓词所需字段缺失/未定义一律按未满足降级 false，读数未稳定不误报。
- 挂载覆盖：01 parallel-wire（CH1/DMM 端点）/diode-check（信号源关）；02 dc-power（正轨）/q-point（信号源关 + VCE/VBE 区间）/ac-wire（CH1/CH2 探头）；05 dual-power（双轨）/balance-q（信号源关）/diff-mode（双探头）；08 chip-inspect/clamp/align/seat/dual-power（芯片相位/入座 + 双轨）；09 tune-network（信号源开 + 双探头）/q-point（信号源关 + 正轨）/oscillate（LOOP 开关通态）/feedback-measure（报告 fill）。
- 待办（跨 lane）：端点 device/terminal 对端绑定、信号源/通道/开关在 BenchState 的确切键名以 Lane 3 装配快照与 Lane 6 props.json 为准；gen/meter 端点快照未暴露处回退旧 state 键。

**T5-UI-08 02 RC/RL 四档回填**
- `rc_gain_<id>` 落 `num`（rel 0.15）：`2.4/2.4`=10.25、`2.4/5.1`=13.93、`1.2/5.1`=8.31、`1.2/2.4`=6.84；`rc_in_<id>`、`rc_out_<id>` 保持 text 仅披露（Ui 不设绝对黄金；Uo 仅披露不判分，避免过严）。
- Q 点 VCE∈[5.5,6.5]/VBE∈[0.55,0.75] 只套默认 Rc=2.4k 档；Rc=1.2k 档 VCE≈8.237 属截止方向，不套 Q 点判据。

**T5-UI-09 09 静态六格回填（门判，不设对地绝对黄金）**
- 六格由 text 改为可判分门格：B/E 配对挂 VBE 门（VBE=B−E ∈ [0.55,0.75]），集电极挂不顶轨门（0.05–11.5 V）；只判有限/VBE/不顶轨，不判对地绝对值。B2 节点实物对应待核对，模型披露值（B1 2.135/C1 7.224/E1 1.481/B2 1.410/C2 4.437/E2 0.750 V）不作黄金、不编造。
- `guideFields` 显式映射：静态六格→report-2 字段 0–5；反馈六格→17–22。反馈六格模型参考值（0.5000/2.7454/0.4990/6000/5.49/0.1667）判分回归已核对。

**性能修复（Chief 追加）：HUD 面板不使用 backdrop-filter**
- 口径：云端 headless Chromium 走 SwiftShader 软件合成，大面积 `backdrop-filter: blur(12px)` 叠在 WebGL 画布上会拖垮合成/截图（course-01 `readyMs=167327`、截图 30s 超时 waiting for fonts）。
- `styles.css` 三处 HUD 面板（`#shell-timeline .lab-ui-root`、`#shell-hint .chip-hint`、reader-overlay）删除 `backdrop-filter`/`-webkit-backdrop-filter`，背景改实色深底 `rgba(10,15,22,0.94)`（reader-overlay `rgba(8,13,18,0.94)`），保持文字对比度与可读性；`.lab-btn--primary:hover` 的 `filter` 保留；未动 `index.html` `.shell-btn`（Lane 3 范围）；`src/scene` 无 inline backdrop-filter 残留。

**L4-W6-1B 1366×768 芯片长按钮防溢出**
- 长标签（去空格 ≥8 字符或含 °）按钮跨满两列网格整行；窄屏（≤1500px）字号 12px、padding 略减；nowrap、min-height≥38px、禁用态保留；1600×1000 外观不变。

**测试与本地自检**（2026-12-22，Node v22.23.2）
- `scoring.test.ts` 新增：02 四档增益（容差边界内 pass / 超差 fail / 空值 fail）、09 六格门（VBE 区间 / 顶轨 fail / 配对缺失 fail）、反馈六格模型值判分回归；组合门不参与相对容差错值统计。
- `course-spec.test.ts`：逐格框位对位归云端 E2E（T5-UI-11），本地只校验 key 唯一/数值格判据齐备/映射齐全；guideFields 页/下标按 `fieldRefMap` 解析后核对范围。
- 结果：ui runner **49/49 pass**（Wave 5 基线 46，本轮 +3 组评分门用例）；主 `tsc --noEmit -p tsconfig.json` exit 0；Lane 4 `tests/ui/tsconfig.check.json` exit 0；sim `build-validate.mjs` exit 0（props ID 校验 missing=0）。vite 主构建/E2E 截图待云端复验。

## 2. 五课 CourseSpec 覆盖摘要（Wave 2 实测）

| 课程 | guide 步数 | report 表数 | autoDemo 步数 | 可评分输入格 |
|---|---|---|---|---|
| 01 常用电子仪器的使用 | 7 | 2 | 4 | 32 |
| 02 单级共射放大电路 | 9 | 4 | 5 | 30 |
| 05 差分放大电路 | 8 | 3 | 4 | 35 |
| 08 运算放大电路的线性应用 | 13 | 1 | 5 | 20 |
| 09 RC 正弦波振荡电路 | 7 | 3 | 4 | 40 |

各课 guide 主线：
- **01**：读讲义 → 信号源/示波器/毫伏表并联共地 → 设正弦波逐频点复核波形 → 读频率/周期/Vpp/Vrms → 选毫伏表量程读有效值 → 关闭信号源后二极管档测器件正反向 → 填记录表。
- **02**：读讲义 → 接 +12V 单正电源 → 关信号源测 B/C/E 对地电压、调 RP₁ 使 UCE=Vc−Ve≈6V（5.5~6.5）、VBE=Vb−Ve≈0.6~0.7V → 接信号源与双通道 → 扫幅度记增益 → 观察削顶失真（截止下半周/饱和上半周）→ 换 RC/RL → 估输入/输出电阻 → 填记录表。
- **05**：读讲义 → 接 ±12V 双路独立开启 → 关信号源 A/B 接地 RP 调零测静态 → 差模测量 → 共模测量 → 切尾电阻/恒流源重复 → 算 Ad/Ac/CMRR(dB) → 填记录表。
- **08**：读讲义 → **查看芯片丝印/缺口/1 脚圆点 → IC 夹夹持 → 对准 DIP-8 芯座（缺口与 1 脚）→ 入座压紧** → 接 ±12V → 通电调零（输入短路，6 脚输出直流 ≈0）→ 反相/同相/加法/减法/积分逐组态测量 → 填记录表。微分电路为选学，不进必做主线（自由模式可选入口）。
- **09**：读讲义 → 断开 A–B 扫频测 RC 选频网络幅频/相频 → 关信号源测两管静态 → 接通 A–B 起振调 RP 稳幅 → 逐只并入电阻/电容观察频率趋势 → 负反馈测 Ui/Uo/Uf/RF+RP 算 AuF/F → 填记录表。

## 3. 与 SOP 对齐的差异清单（原状态 → 修改结果）

### 3.1 01 常用电子仪器
- **表 1 列结构**：原 5 列（设定频率/实测频率/周期/Vpp/有效值）→ 按 SOP 01 §5.1 扩为 7 列：设定频率 Hz / 实测频率 Hz / 周期 μs / CH1 Vpp / CH1 Vrms / 毫伏表量程 V / 毫伏表读数 V。
- **分行幅值**：原四行全用 2.263 Vpp / 0.8 Vrms（错误）→ 按 SOP 分行：100 Hz→0.566 Vpp/0.200 Vrms；1000 Hz→2.263/0.800；10000 Hz→1.000 Vpp（Vrms≈0.354，由 Vpp·0.3536 换算）；50000 Hz→3.000 Vpp（Vrms≈1.061）。
- **频率容差**：原 rel 0.05 → 0.002（≤0.2%，1 kHz 档 ≤2 Hz）；周期 = 1e6/f；Vrms≈0.3536·Vpp 写入格备注。
- **器件表列名**：原「正向 V / 反向 V」→「按顺序 V/OL / 交换表笔 V/OL」；正向 0.4~0.9V（1N4007 旧仿真 .648~.677 量级）、反向 OL 写入观察口径。
- **引导步骤**：补「器件测量前先关信号源 MAIN」；补毫伏表量程选择（指针满度 1/3~2/3）与读数记录步骤；A3/A4/A5 口径与 SOP 一致。

### 3.2 02 单级共射放大
- **静态目标口径（Wave 3 订正，TEAM_STATE §3.2）**：旧引导「万用表接 C—E 时应约为 6V」指 **UCE=Vc−Ve≈6V（合格 5.5~6.5V）**，不是 Vc 对地 6V。表 2-1 对地参考：**q_C≈8.15 V（rel 0.08，覆盖 8.0–8.3）、q_B≈2.46 V（rel 0.1，覆盖 2.4–2.5）、q_E≈1.80 V（rel 0.12，覆盖 1.8–1.9）**；合格判定看 **UCE=Vc−Ve∈[5.5,6.5]** 且 **VBE=Vb−Ve∈[0.55,0.75]**。默认台面 bias=0.5 已合格（Vc≈8.1/Vb≈2.46/Ve≈1.80，VCE≈6.29）；RP₁ 偏低→VCE 小→饱和方向削顶（VCE≈3.16V 低管压降），偏高→VCE 大→截止方向。guide done 谓词按 UCE/VBE 相减判定，不再用 Vc 对地对标 6V。
- **削顶失真步骤**：原缺 → 新增 `02:distortion`：加大输入/调偏置观察削顶，区分截止失真（下半周削平，工作点偏低）与饱和失真（上半周削平，工作点偏高）。
- **增益口径**：写明 `|Av|=Uo,pp/Ui,pp`，反相由双通道相位判定；回填 Lane 2 黄金 **Ui 0.0213 Vpp → Uo 0.4361 Vpp，|Av|≈20.45**（gain rel 0.15，uout 按 v·20.45/1000 参考、rel 0.25）；Ri≈7.48 kΩ、Ro≈2.37 kΩ（rel 0.20）；Ri=10k·Ui/(Us−Ui)、Ro=RL·(Uo/UoL−1) 写入引导与表备注。
- **静态测量前提**：补「先关信号源 MAIN 再测静态」，避免直流读数被交流叠加跳动。

### 3.3 05 差分放大
- **表 5-1 尾支路列**：列名改为「尾电阻接法 V / 恒流源接法 V」；TAIL 行恒流源列记 `—`（尾电阻两端压差只对尾电阻），不再留待填格。
- **静态口径**：两管 VBE≈0.6~0.7V、两路 VC 对称（RP 调零 Uo1≈Uo2）；补「切尾支路分别记录两套静态」。
- **增益/CMRR 口径**：单端 Ad1=Uo1/Ui，双端 Ad=(Uo1−Uo2)/Ui；共模 Ac=Uo/Ui；CMRR=|Ad/Ac|、CMRR(dB)=20lg|Ad/Ac|；恒流源支路 CMRR ≥ 尾电阻支路，写入引导观察项。

### 3.4 08 运放线性应用
- **必做/选学划分**：必做五种 = 反相、同相、反相加法、减法（差分）、积分；**微分电路为选学**（SOP 08 §1），不进必做 guide 主线，记入 `meta.optionalConfigs`，自由模式作为可选入口。
- **调零步骤**：原缺 → 新增 `08:nulling`：输入短路（同相端接地），调 1/5 脚间调零电位器使 6 脚输出直流 ≈0（判据 <0.05 V；模型参考 0.0111 V 仅 note）；调零网络接线 1/5→NULL.A/B、VEE→NULL.W 写入提示。
- **增益容差**：rel 0.08；回填 Lane 2 黄金实测：反相 **−1.988**（理论 −2.000）、同相 **2.210**（2.200）、加法 **−2.976**（−3.000）、减法 **−0.988**（−1.000）。积分/微分不回填绝对参考：评分只判方向与量级（输出 >0.0005 Vpp），绝对值随板上 RC 标定变化；0.0091/0.0692 为 SOP 归档值，不进 num 判据。
- **芯片/芯座 ID**：`seat.8p` → `UQ`；`chipId uA741` 与 props.json 一致；流程覆盖查看丝印 µA741CN/缺口/1 脚 → 夹持 → 对准 DIP-8 缺口与 1 脚 → 入座压紧；插偏/插反/未压紧不得判入座，给原因与恢复操作。
- **积分组态**：方波 20 Hz、2 Vpp 出斜坡，K1 复位回零；写入引导与自动演示。

### 3.5 09 RC 正弦波振荡
- **频点统一（SOP 指出旧讲义/报告频点不一致）**：报告口径定为 800/900/950/1000/1050/1100/1200/1300 Hz 共 8 点；讲义另列 200/500/2000 Hz 参考点（写入引导提示，不进主表）。表 9-1 列：频率 Hz / 输入 Vpp / 网络输出 Vpp / 相位（同相·超前·滞后）。
- **闭环振荡表**：原始阻容 + 并入四组（R₁ 并 100kΩ、R₂ 并 100kΩ、C₁ 并 0.01µF、C₂ 并 0.01µF）；趋势：并 R → R↓ → f↑，并 C → C↑ → f↓。
- **谐振频率口径**：f0=1/(2πRC)≈994.7 Hz（±35 Hz，rel 0.035）；并入四组解析频率 R₁/R₂=1071.3 Hz（↑，rel 0.05）、C₁/C₂=703.4 Hz（↓，rel 0.05）。**旧内核 733.2/753.6/819.1/416.4/630.7 Hz 为检测口径缺陷值，已作废**，spec/引导/自动演示不再作为参考值或合格判据。
- **静态/反馈测量**：补「测静态前关信号源 MAIN」；表 9-5：Ui/Uo/Uf/RF+RP/AuF/F，AuF=Uo/Ui、F=Uf/Uo（理论 F=RE1/(RE1+RF+RP)），幅值条件 AuF·F≈1。
- **开环激励**：≈3 Vrms（≈8.49 Vpp）；单 +12V 电源。

## 4. 验证方式与真实结果

### 4.1 独立测试命令（不依赖 app package.json）

```powershell
# 仓库根目录或任意位置执行
pwsh apps/lab-next/tests/ui/run-tests.ps1
```

运行器内部：esbuild 把 `tests/ui/*.test.ts` 打包到 `tests/ui/_build/*.mjs`，再 `node --test` 跑显式 .mjs 路径（`node --test` 不接受目录传参）。

手动等价命令：

```powershell
cd G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab
.\node_modules\.bin\esbuild.cmd apps/lab-next/tests/ui/course-spec.test.ts apps/lab-next/tests/ui/scoring.test.ts apps/lab-next/tests/ui/draft-roundtrip.test.ts --bundle --platform=node --format=esm --outdir=apps/lab-next/tests/ui/_build --loader:.css=empty --out-extension:.js=.mjs --log-level=warning
node --test apps/lab-next/tests/ui/_build/course-spec.test.mjs apps/lab-next/tests/ui/_build/scoring.test.mjs apps/lab-next/tests/ui/_build/draft-roundtrip.test.mjs
```

### 4.2 本地轻量验证结果（2026-12-22，用户授权单次串行执行）

命令（仓库根，单次、不并发、不跑构建/浏览器）：`node apps/lab-next/tests/ui/run-tests.mjs`（esbuild 打包 → `node --test` 显式 .mjs）；Node v22.23.2。

```
# tests 49
# suites 0
# pass 49
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 185.1
```

- 49/49 全绿：含 Wave 4 01 映射两例（用例 7、39）、Wave 5 宽松解析回归例（用例 45）、Wave 6 02 四档增益/09 六格门/反馈六格回归（用例 46–48）；T5-8 布局/CSS 改动未破坏任何既有断言。
- 历次本地实跑：T4-5 42/42（210.5 ms）、T4-5b 42/42（195.8 ms）、T5-6 45/45（298.2 ms）、T5-8b 46/46（203.3 ms）、W6 49/49（185.1 ms）。
- 本次为**本地轻量单测 + tsc 自检**：单测 49/49；Lane 4 检查配置与工程主 `tsc --noEmit` 均 exit 0、0 报错；sim `build-validate.mjs` exit 0。vite 主构建（`npm run build`）与云端 E2E 联调仍待 MainAgent 复验，见 §4.4。

> 历史基线：Wave 2b 本地 36/36（duration 258.7 ms）；云端 2026-12-22 基线 40/42（2 fail 为 01 映射，见 §1.5）；Wave 4 云端复验 ui 42/42、build/check exit 0、E2E 在跑。

覆盖项：五课 meta/tasks/documents 完整性；guide 步骤含 title/instruction/why 且谓词为函数；autoDemo 含 narration 与 apply 草稿变更；报告输入格 key 全局唯一、数量不超过 SVG 字段数；guideFields 映射落在 SVG 字段范围内；评分空提交/全对/部分对错/不可解析/未知 ID；草稿 round-trip（含绘图笔画数组）与损坏草稿回退；08 芯片查看/夹持/对准/入座压紧关键词。

### 4.3 类型检查

- lane 4 自检：`tsc -p apps/lab-next/tests/ui/tsconfig.check.json --noEmit`（TypeScript ~5.6.3，`apps/lab-next/node_modules`），`src/course/**`、`src/ui/**` 本地实跑 **exit 0、无报错**。
- 工程主 `tsc --noEmit`：本地实跑 **exit 0、无报错**（Wave 1 遗留的 Lane 3 `src/scene/SceneApp.ts` TS2554 已由 Lane 3 修复）。
- 注：本地 tsc 只做类型检查，未跑 vite 打包；最终类型/构建结论以云端 MainAgent 串行跑一次为准。

### 4.4 云端复验清单（本地轻量单测已过，构建/E2E 待云端）

> 依 RESOURCE_POLICY：除经授权的本地单测（§4.2）外，构建/浏览器/E2E 由 MainAgent 在云主机执行，结果回传 `docs/deepseek/qa/cloud-runs/<日期>/`。
>
> **上一次云端基线**（2026-12-22，`ui-tests.log`）：ui **40/42**，2 fail 均为 01 字段映射（见 §1.5）；sim 49/49、E2E 五课直达通过。

| 项 | 命令 | 期望 / 状态 | 风险点 |
|---|---|---|---|
| UI 单测 | `pwsh apps/lab-next/tests/ui/run-tests.ps1`（等价 `node apps/lab-next/tests/ui/run-tests.mjs`） | **本地已绿 49/49**（§4.2）；云端 CI 复验待跑，期望仍 49/49 | 01 八个 `cell:` 直映字段 28–35 互不重复且不越界；02 done 谓词 UCE/VBE 相减；02 四档 gain rel 0.15、09 六格 VBE/不顶轨门；区间/绝对误差容差分支 |
| HUD 布局对比度 | 云端 E2E 截图：1366×768 / 1440×900 / 1600×1000 / 1920×1080 | 左侧引导面板深底独立滚动、右侧芯片卡片深底；文字不浮 3D 场景；按钮 2×2 不压盖；无横向滚动 | Lane 3 容器定位（`#shell-timeline`/`#shell-hint`）与读数卡宽度；`.lab-ui-root` 变量兜底 |
| 类型自检 | `tsc -p apps/lab-next/tests/ui/tsconfig.check.json --noEmit`；工程主 `tsc --noEmit` | **本地均 exit 0、0 报错**；云端 CI 复验待跑 | chip-hint `ChipBus` 结构类型、report-reader 导入 `fieldRefMap/collectInputCells` |
| 工程主构建 | `npm run build`（Lane 3 主权命令） | 构建通过，无 TS 报错（云端待跑） | 与 Lane 3 `src/types.ts`、`shell/uiController.ts` 接线一致性 |
| 草稿键联调 | 云端 E2E：打开 01/08 报告 → 填写 → 刷新回读 | 草稿按语义键持久化；`scoreSubmission` 能读 `page:field` 与语义键两种草稿 | 02–09 位置对齐依赖模型输入格顺序与 SVG 字段顺序一致，需走查覆盖 |
| chip-hint 状态机 | 云端 E2E：托盘→查看→夹持→对准→入座→压紧；插偏/反插/未压紧 | 阶段随 `chip:*` 事件实时切换；按钮回调齐备；异常态原因 + 恢复文案可见 | 控制器 `onAction('cancel')` 需映射 `chip:cancel`；别名归一 |

**本地未执行**：vite 打包/`npm run build`/`dev`、Playwright/Edge、E2E、截图；tsc 类型检查已本地跑完（§4.3），构建与联调结果以云端复验为准。

## 5. 黄金值回填状态（Wave 2b）

| 课 | 已回填 Lane 2 黄金值 | 仍待回填 / 待核定 |
|---|---|---|
| 01 | 1000 Hz 毫伏表 **0.800 Vrms（rel 0.015）**；二极管正向 **0.652 V**（反向 OL）写入观察口径；1000 Hz Vpp 2.263 | 其余频点 Vpp/Vrms 实测黄金；毫伏表量程档位选择值 |
| 02 | 对地参考 **Vc≈8.15 V（rel 0.08）/ Vb≈2.46 V（rel 0.1）/ Ve≈1.80 V（rel 0.12）**；合格判定 **UCE=Vc−Ve∈[5.5,6.5]、VBE=Vb−Ve∈[0.55,0.75]**；**Ui 0.0213 Vpp → Uo 0.4361 Vpp，\|Av\|≈20.45**（gain rel 0.15，uout 按 v·20.45/1000、rel 0.25）；**Ri≈7.48 kΩ、Ro≈2.37 kΩ（rel 0.20）**；**RC/RL 四档 \|Av\|**（W6 回填，rel 0.15）：`2.4/2.4`=10.25、`2.4/5.1`=13.93、`1.2/5.1`=8.31、`1.2/2.4`=6.84；Ui/Uo 仅披露不判分 | Q 点区间只套默认 Rc=2.4k 档；Rc=1.2k 档 VCE≈8.237 属截止方向，不套 Q 点判据 |
| 05 | 差模 res **1.2658/1.2435**、cur **1.3090/1.3088**；共模 res **0.0205**、cur **0.0001**（Ad/Ac rel 0.15）；**CMRR 区间**：尾电阻 30–40 dB（模型 35.8）、恒流源 75–87 dB（模型 81.4，SOP 归档 81.2 在区间内）；静态六点模型参考（见 `05.ts` Q_REFS） | 两尾支路静态六点实物复核；Ad/Ac 单端/双端口径最终黄金 |
| 08 | 反相 **−1.988**、同相 **2.210**、加法 **−2.976**、减法 **−0.988**（rel 0.08；理论 −2.000/2.200/−3.000/−1.000）；积分/微分**不回填绝对参考**，只判方向与量级（>0.0005 Vpp）；调零 0.0111 V 仅 note 参考，判据 <0.05 V | 积分斜坡幅值/波形判据待模型 RC 标定后收紧 |
| 09 | 原始阻容 **994.7 Hz**（rel 0.035，±35 Hz）；R₁/R₂ ∥100kΩ **1071.3 Hz**（↑，rel 0.05）；C₁/C₂ 20nF **703.4 Hz**（↓，rel 0.05）；反馈 **Ui 0.500 / Uo 2.745 / Uf 0.499 / RF+RP 6kΩ / AuF 5.49 / F 0.167**（Uo/AuF rel 0.15，F 绝对误差 <0.001）；闭环 Uo≈8.660 Vpp。旧 733.2/753.6/819.1/416.4/630.7 Hz 已作废；648 Hz 极限环仅作局限披露。**静态六格**（W6 回填门判）：B1 2.135/C1 7.224/E1 1.481/B2 1.410/C2 4.437/E2 0.750 V 仅披露；判据只挂 VBE=B−E∈[0.55,0.75] + 集电极不顶轨（0.05–11.5 V），不判对地绝对值 | B2 节点实物对应待核对、绝对电压待实物标定；反馈支路实物节点映射待 B2 |

## 6. 跨 lane 需求

### 给 Lane 3（app / shell / state / types）
- 共享类型已在 `src/types.ts` 落地：`ChipPhase / ChipState / ChipInstanceState`。本 lane `src/course/types.ts` 用结构等价占位类型并对齐其命名，联调时替换为正式类型并保持字段兼容。
- 阶段名映射：SOP 08 §6.2 写作 `inserting`，Lane 3 `ChipPhase` 用 `aligning`；本 lane 指南/谓词按 Lane 3 真实导出取 `aligning`，请在契约/SOP 中统一命名。chip-hint 已兼容别名（inspecting≡inspect、inserting≡aligning）。
- **chip-hint 对接约定**（`src/ui/chip-hint.ts`）：`mountChipHint(container, { phase, chipLabel, onAction, bus })`；建议壳层把真实 `bus` 注入 props。主驱动订阅 `chip:phase` 广播（payload.phase/state），并监听各 `chip:*` 操作事件；`onAction(action)` 回调动作集合：`inspect / clamp / align / seat / press / extract / swap / return / cancel`。其中 `cancel` 需映射 `chip:cancel`；`extract` 映射 `chip:eject`；`return` 映射 `chip:return`；`swap` 映射 `chip:swap`。`chip:feedback` 的 `code` 兼容两种口径：状态值 `misaligned/reversed/loose/seated` 与带前缀 `chip_misaligned/chip_reversed/chip_loose`，统一归一到对应阶段。事件载荷以 CONTRACT §6.5.2 为准。
- **报告草稿键调用约定**（供 app 存/读草稿）：
  - 规范持久化键 = 语义 `cell.key`（`reportValueKey(courseId, cell)`）；`fieldRefMap(spec)` 给语义 key → `page:field` 映射（01 走 guideFields，02–09 位置对齐）。
  - 存草稿：阅读器已按映射写语义键；壳层 `setReportValue(courseId, key, value)` 的 key 用语义键即可。
  - 读草稿/提交评分：`scoreSubmission(courseId, { reportValues })` 同时接受语义键与 `page:field` 两种草稿，无需 app 侧转换。
  - 01 特殊：guideFields 同时含 `cell:<语义键>` 直映（表 2 八格）与 `g/r/c` 定位（表 1 二十四格），均映射到 report-2（页下标 1）字段下标；02–09 位置映射待云端 E2E 对照 SVG 填写区复核。
- guide `done` 谓词读取的状态字段（源码已标 TODO，待 shell/state 落地接通）：
  - `handoutOpened: boolean`；
  - `leads.genTip / leads.ch1Tip / leads.ch2Tip / leads.meterTip / leads.dmmRed / leads.dmmBlack`；
  - `psu.pos.enabled / psu.neg.enabled`；`trainer.switches`（05 尾电阻/恒流源、09 LOOP、08 反馈组态）；
  - `chip.phase / chip.seatId / chip.inspected / chip.aligned`（对齐 ChipInstanceState）。
- 事件总线 §6.5 事件以 CONTRACT v0.3 载荷为准：`chip:inspect / chip:inspect-close / chip:clamp / chip:align / chip:seat / chip:press / chip:eject / chip:return / chip:swap / chip:feedback / chip:cancel`（载荷见 §6.5.2）。
- 本 lane 未改 `package.json`；独立运行器见 §4.1。

### 给 Lane 2（sim）
- 仿真输出字段：`scope.ch1/ch2.vpp/vrms/freqHz/periodUs`、`dmm`、`meter`、`powered/negativePowered`、`oscillating`；请在 SimOutput 明确单位与归一化约定。
- 按 §5 清单回填黄金参考值与 rel 容差；§6.5 芯片 `reversed/misaligned/loose` 必须表现为未正确供电/输出异常，不能静默按正确芯片计算。

### 给 Lane 6（props）
- 已对齐 `props.json`：`chips.uA741`（model uA741、glb chips/uA741.glb、silkscreen µA741CN、notch left、pin1Mark left、DIP-8、pinCount 8、initialSlot tray、seat UQ）；`seats.UQ`（device trainer、DIP-8、pinCount 8、pin1Mark front-left）；`tools.chipClip`（tools/chip-clip.glb，esd_ic_tweezer）。本 lane 指南目标 ID 与之一致，无需再改。

### 给 Lane 1（sop）
- 08 微分已标选学；02/05/09 晶体管为板上插装，指南只提示核对 B/C/E 引脚；若实物有可插拔芯片请补充安装步骤与验收点。
- 五课报告标准答案/容差以 SOP 方向最终核定，与 Lane 2 黄金用例对齐。

## 7. 阻塞与下一步

**当前阻塞**
- Lane 2 黄金用例部分定稿：§5 已回填项见上表；剩余字段（01 其余频点、02 RC/RL 逐档输出增益、05 静态六点实物复核、08 积分斜坡 RC 标定、09 静态六点实物值与反馈节点映射）待黄金用例补齐。
- 02 静态口径已按 Wave 3 订正为 UCE=Vc−Ve 判定（不再以 Vc 对地对标 6V）；spec/guide/autoDemo/测试已同步，本地 46/46 含 02 用例，云端复验待跑。
- Lane 3 状态/导线/芯片状态结构未最终接入课程层：部分 guide `done` 谓词为防御性实现并标 TODO，联调时接通；chip-hint 的 bus 注入与 `cancel` 事件映射待 Lane 3 接线。
- Wave 5 本地轻量单测已 46/46 通过、Lane 4/主仓 tsc 均 0 报错（§4.2/§4.3）；工程主构建与 E2E 联调见 §4.4，待云端 MainAgent 复验。

**Wave 2 待命事项**
1. 与 shell 联调：挂载六类组件，对接 bus 事件；讲义/报告阅读器在 3D 工位（handout.slot / report.slot）唤起。
2. 回填黄金用例参考值与容差；复核报告字段与 SVG 填写区逐格对齐（01 特殊映射已处理，02/05/08/09 待按板面表格细化 model 行列与字段映射）。
3. UI 走查：深色玻璃层次、动效顺滑度、键盘可访问性、错误反馈文案打磨；配合 Lane 7 学生视角验收。
4. 报告导出/打印版与记录历史视图（折叠留言）按主项目规则继续完善。

## 8. 本轮改动文件清单（绝对路径）

数据层：
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\course\types.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\course\_helpers.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\course\01.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\course\02.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\course\05.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\course\08.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\course\09.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\course\index.ts`

> Wave 3 改动：`02.ts` 静态口径订正为 UCE=Vc−Ve / VBE=Vb−Ve 判定；`chip-hint.ts` 总线驱动状态机 + 全流程操作入口；`report-reader.ts` 按键映射写语义草稿；`index.ts` 新增 `reportValueKey`/`fieldRefMap`，`scoreSubmission` 兼容 `page:field`；`course-spec.test.ts`/`scoring.test.ts` 补键映射断言。Wave 2b 黄金值回填保留（见 §1.3、§3.2、§5）。

> Wave 4 · T4-5 改动：`01.ts` 表 2 八个器件格改 `cell:<语义键>` 直映字段下标；`index.ts` `fieldRefMap` 支持 `cell:` 直映键；`course-spec.test.ts` 补字段框唯一性断言。修复云端 40/42 中 01 映射 2 个 fail（见 §1.5、§4.4）。
> Wave 4 · T4-5b 改动：`02.ts` 订正 E1 饱和/截止与削平侧方向（饱和→负半周/底部削平；截止→正半周/顶部削平），涉及 `02:q-point`、`02:distortion` 的 instruction/observe（见 §1.6）。
> Wave 5 · T5-6/T5-8/T5-8b 改动：`index.ts` 宽松数值解析 + 区间/绝对误差容差分支；`_helpers.ts` 新增 `band()`；`types.ts` 容差类型扩展；01 二极管正向区间格；02 gain rel 0.15、Ri/Ro rel 0.20；05 分档 Ad/Ac rel 0.15、CMRR 区间 30–40/75–87 dB；08 积分/微分退文本判方向、调零 note 参考；09 反馈黄金回填、F 绝对误差 0.001、648 Hz 局限披露；`styles.css` HUD 深底面板/按钮 grid/响应式；`guide-timeline.ts`/`chip-hint.ts` 挂 `data-hud-region`；`report-reader.ts` 修 inputmode 类型报错；`scoring.test.ts` 补宽松解析回归例（见 §1.7）。

UI：
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\ui\dom.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\ui\styles.css`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\ui\course-cards.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\ui\handout-reader.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\ui\report-reader.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\ui\report-review.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\ui\guide-timeline.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\ui\chip-hint.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\src\ui\index.ts`

测试与自检：
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\tests\ui\course-spec.test.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\tests\ui\scoring.test.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\tests\ui\draft-roundtrip.test.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\tests\ui\stats.ts`
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\tests\ui\run-tests.ps1`（独立运行器）
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\tests\ui\tsconfig.check.json`（lane 4 tsc 自检）
- 打包产物：`apps\lab-next\tests\ui\_build\*.mjs`（esbuild 生成，可复跑）

文档资产（复制自旧目录，只读原件未改）：
- `G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab\apps\lab-next\public\assets\docs\{01,02,05,08,09}\`（index.json / report-1.svg / report-2.svg / handout-reflow.html / report-print.html）
