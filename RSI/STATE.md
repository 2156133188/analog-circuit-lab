# STATE — Lab3D RSI

更新时间：2026-12-24 11:30 (Asia/Shanghai)
工作分支：`rsi/lab3d-delivery-20261224`
起点备份 commit：`05a4a3a` / tag `backup-lab3d-rsi-20261224-0145`
main：仍为 `03cbbf6`（未推送、未改动）

## 已完成（继承前序验收）
- Skydive 已彻底删除回档，保留旧气泡 + 右上任务卡 + 时间线。
- 步骤可直达/跳过、无硬门禁、跳步补齐实验台状态但不填报告、气泡避让已做。
- 自动演示慢速化、帮做一步只完成当前一步。
- 万用表：横放；插孔锚点抬高；32 档 DMM 拨盘（`DMM_DIAL` in `devices.js`），点击 +1 档、拖动每 12px 一档，DCV 20V 默认档，支持 OHM/DIODE/ACV/A 等量程与 OL；`setForGuide` 映射 V/mV/OHM/DIODE。
- 万用表探针已移到表身左右两侧台面（`leads.js` parking: dmmRed [51.4,-29], dmmBlack [31.6,-29]），表笔线从插孔直出前缘，不再横跨表盘；已截图确认 `dmm-dial-new5.png`。
- `npm run build` 成功（runtime.js 895.2kb）。

## 本轮已完成（2026-12-24 02:20）
- 左上角导航重做为组件：返回按钮（箭头）+ 渐变“实验 02”徽章 + 标题/模式副标题 + “操作指南 ?”按钮；`index.html` `style.css` `main.js` 已改，runtime 缓存版本更新为 `rsi-delivery-1`。
- 按键教学整页重写：去掉绿色，统一蓝黑玻璃主题；7 张编号卡片（01–07）+ 标签 + 清晰键帽 + 蓝色主按钮；文案重写更贴合真实操作；`controls-guide.js/css` 已替换。
- QA 截图：`rsi-nav-after3.png`、`rsi-guide-after3.png`、`rsi-after-close.png`；`npm run build` 成功，`check:analog`、`check:kits` 均 exit 0。

## 本轮已完成（2026-12-24 03:15）
- 右上角任务栏重设计：蓝黑玻璃卡片 + 标题蓝点 + 进度胶囊（当前阶段/进度）+ 分段进度条 + 独立滚动步骤框（行高 42px、当前琥珀高亮、已完成青绿、状态小胶囊）+ 三键控制条 + “当前步骤”区 + 高亮“帮我做这一步/开始自动演示”按钮；折叠后只留标题/当前步骤，隐藏进度胶囊避免截断，宽度 245px 无裁切。
- 时间线滚动改为“按需滚动到可见区”，去掉原先首尾各 122px 空白，首屏可同时看到 6 个步骤；`guide-timeline.js` center() 改按需滚动并给按钮加 title。
- 缓存版本：`style.css?v=rsi-taskbar-2`、`start.js?v=rsi-delivery-2`、`runtime.js?v=rsi-delivery-2`。
- QA 验证：`rsi-taskbar-1.png`（实验02步骤1，1440×900，卡片约 545px，无溢出）、`rsi-taskbar-browse.png`（点击第9步跳转并自动补齐前8步，到步骤9）、`rsi-taskbar-next.png`（下一步到步骤10）、`rsi-taskbar-collapsed2.png`（折叠 245px，标题不截断）；`npm run build` 成功，`check:analog`、`check:kits` 均 exit 0。

## 本轮已完成（2026-12-24 04:40）
- 万用表 32 档实测闭环：真实点击 33 次依次 0→31 并在边界钳制；真实拖拽 `dx=120` → +10 档、`dx=-60` → −5 档（约 12px/档）。重排 `DMM_DIAL` 使 ACA/nS 顺序与面板印刷一致；新增 `DMM_ANGLES` 32 档角度表（按面板纹理逐标签映射），指针与刻度对位，默认档仍 DC 20V。
- 重写万用表 LCD：768×512 画布下量程标签右对齐 x=730、字号 46，主读数/单位补齐 ACV/ACA/A/CONT/DIODE 显示；截图 `rsi-dmm-lab02-c3.png`（DC 20V / 8.087 V）、`rsi-dmm-lab02-ohm2.png`（OL kΩ）、`rsi-dmm-lab02-diode2.png`（DIODE / OL）、`rsi-dmm-lab02-acv2.png`（AC 750V~ / 0.000 V）。
- 引导避让万用表：DMM 读数目标环下移到 LCD 下沿，不再压住数字与单位；聚焦万用表时气泡保护区域扩大到整机（left .19 / right .66 / top .14 / bottom .95），目标不在画面时气泡固定最左侧；阶段胶囊改“阶段 2/7 · …”，长阶段名省略号截断、不压折叠按钮（`rsi-taskbar-lab08.png`）。
- 多实验 DMM 读数回归：实验 02 集电极 8.087 V；实验 05 B₁ −0.0436 V；实验 08 反相比例 U+ 0.0000 V；均经跳步自动接线/上电后 `dmmIndex=7 / range=20 / mode=V`。实验 09 与完整学生路径待下一轮。
- `npm run build`、`npm run check:analog`、`npm run check:kits` 均通过（exit 0）。

## 本轮已完成（2026-12-24 05:35）
- 时间线按阶段分组 + 手风琴折叠（`guide-timeline.js`）：≥60 步且带 phase 的课程（02/05/08/09）自动按阶段生成可折叠组头（阶段名 + 已完成/总数），默认只展开当前阶段；当前步骤跨组时自动展开新组并收起之前仅自动打开的组，用户手动展开的组保持打开；短时间线（01，42 步）保持平铺。实验 08 从 1361 行平铺改为 7 个阶段组，首屏 `scrollHeight` 302px（原 1361 行），点表 8-1 测 U+ 自动只展开阶段 2（可见 319 行 = 1 组头 + 311 步 + 其余 6 组头），跨组“下一步”自动切换，手动展开的阶段 4 在推进后仍保持展开；截图 `rsi4-lab08-groups.png`、`rsi4-lab08-accordion.png`。
- 09 清理重复步骤：`experiment09Steps` 移除阶段 4 处重复的 `osc-remove-meter-red/black`（阶段 3 末尾的 `static-meter-red-reset/black-reset` 已完成同一动作），时间线 222 → 220 行，红/黑表笔拔下各只出现 1 次；8 个阶段组正常显示（领任务 / 测选频网络 / 测静态工作点 / 闭环起振 / 改变阻容 / 测负反馈 / 填写报告 / 提交实验）。
- 实验 09 实跑：跳步到“测量 V₁ 基极 B₁”得 2.1348 V（DC 20V），相位组自动切到阶段 3；“测量 R_F + R_P”得 2999.1 Ω（OHM 20kΩ）；跳到绘图步“绘制实验原理图”弹出的记录表 SVG 上真实拖拽一笔 → 记录 `0:2` 有 1 笔并自动推进到“列出实验原理公式”；依次填写公式 `0:3`、思考题 `0:23`、姓名 `0:0`、学号 `0:1` 均推进；跳到最后一步“提交实验报告”后点击提交弹成绩框（0/100、38 项待复核，报告空格未被自动填，符合不硬卡/不代填）。截图 `rsi4-lab09-static-b1.png`、`rsi4-lab09-ohm.png`。
- 5 实验回归（跳步/记录/提交）：01 示波器读 1 kHz 0.800 Vrms（CH1 Vpp 2.263 V / 1000 Hz，毫伏表 0.80005 V），跳提交后 0 报告值、提交可完成；02 集电极 8.0867 V 并记录 `0:17`，提交到 313 步并弹结果框；05 B₁ −0.043579 V 记录 `1:1`，提交到 232 步；08 表 8-4 减法 Uo −3.9866 V（约 −4.0 V），“下一步”与读数均正常；全部 5 实验可由任务栏任意直达/跳过、不填表也能提交。
- 自动演示/帮做一步回归：02 点“帮我做这一步”只完成“接通 +12V↔UCC”并停在“打开总电源”；自动演示 3.5s 仍处于“镜头移到…稍后执行”的慢速节奏，可随时停止。
- 缓存版本：`style.css?v=rsi-taskbar-4`、`start.js?v=rsi-delivery-7`、`runtime.js?v=rsi-groups-3`；`npm run build`、`check:analog`、`check:kits` 全部 exit 0。

## 本轮已完成（2026-12-24 06:45）
- 实验 01 不跳步完整学生路径实跑：真实鼠标逐根接线（genTip/genGnd/ch1Tip/ch1Gnd/meterTip/meterGnd）、1k/100/10k/50k 四组读数（0.800 Vrms、0.200 Vrms、1.000 Vpp、3.000 Vpp）、DMM 旋钮逐档点到 DIODE、两次二极管（0.652 V/OL）与六次三极管（OL/0.6778/OL/OL/0.6676/OL → B=2 NPN 硅）、26 格报告逐格填写并提交 → **100/100，26/26 正确**。证据 `walk01_r5.log`、`walk01_r5c.log`。
- 修复真实路径发现的视觉缺陷：红表笔停在 DMM 右侧时，松弛导线鼓包朝向表身、从面板右下角上方绕过（`rsi5-lab01-diode-step.png`）。`leads.js` 的 `rope()` 对万用表表笔（clearDmm）把松弛环初始方向改为偏外侧+台面前方，修复后红线从插孔向下绕到台面，不再压表身/表盘（`rsi5-dmm-park-fixed.png`、`rsi5-dmm-park-fixed-crop.png`）。缓存版本 `start.js?v=rsi-delivery-8`、`runtime.js?v=rsi-wire-5`。
- 实验 09 静态工作点手动补测：手动拿起红表笔并用「找位置」定位 V₁ 基极 B₁，点击放下后气泡显示「直流电压 实测 2.1348 V」，聚焦 DMM LCD 2.135 V（DC 20V）；红表笔停在台上时线缆不压表身。
- 02/05/08 回归：02 集电极 8.0867 V（8.087 V）、05 B₁ −0.04358 V、08 表 8-1 U+ 0.000004089 V，分组显示与表笔走线正常；`npm run build`、`npm run check:analog`、`npm run check:kits` 全部 exit 0。
- 新增交付文档 `RSI/导师使用说明与验收记录.md`：启动方式、界面与基本操作、万用表要点、5 实验流程与关键读数、验收证据与已知边界。
- QA 脚本 `tools/qa/lab3d/walk01.mjs` 适配 32 档 DIODE 点击与表笔拾取，可重复跑通实验 01 全流程。

## 本轮已完成（2026-12-24 07:55）
- 实验 02 不跳步完整学生路径实跑：从打开讲义、逐根接线/拆线（`patches` on/off、DMM/信号源/示波器探头拾取与落板）、上电、DMM 切 DC 20V、信号源 keypad 设频/幅值、CH1/CH2/示波器开关，到 13 组 capture 全部真实鼠标点击完成：表 2-1 静态 3 组（2.46438 / 8.08665 / 1.80667 V）、表 2-2 增益 3 组、表 2-3 负载 4 组、表 2-4 输入/输出电阻（Ri 7.51014 kΩ、Ro 2.36498 kΩ）、表 2-5 输出失真 2 项；测量 capture 自动写入报告实测格，再真实点击/键入补齐公式、预习空、理论估算、思考题、手绘原理图 46 笔与 ui/uo 反相波形 2 笔（共 59 个报告值键），提交 **100/100，0 项复核**。证据 `walk02_r6a/b/c/d.log`、`fill02.mjs`、`gen-sketch.mjs`+`draw.mjs`、截图 `rsi6-lab02-report-page2.png`、`rsi6-lab02-submitted.png`。
- 修复实跑发现的 3 个引导缺陷：
  1. 步骤“拿起万用表黑/红表笔”时镜头在板面，表笔被右上任务栏/气泡遮挡，原“找位置”需点两次才移动镜头。`guide.js` 新增 `focusRef(ref)`：task→task、lead→(station 非 home/task/record 时聚焦该工位，否则 home)、port→board、report→record、其余按 station；`locate.onclick` 改为每次单击都 `forced=true; linger=null; layoutDirty=true; focusRef(step.anchor)`，不再需要两点守卫；`jumpToCue` 同样复用 `focusRef`。
  2. 未连接的表笔 anchor.station 原固定 `'home'`，导致“找位置”/跳步无法从任务栏遮挡中定位探针。`analog-course-guide.js` 中万用表表笔用 `'dmm'`（横向 DMM 聚焦时红/黑探针与目标环清晰可见），信号源/示波器探头用 `'home'`（聚焦 gen 会把桌上探头推出屏幕外），已握持/改线仍用 `'board'`。
  3. 远距离跳步缺少进度反馈：`guide.js` 在 `navigating` 时向任务栏状态行输出“正在补齐前面步骤的实验台状态与读数…”，跳转期间按钮禁用、步骤自动快进，完成自动恢复。证据 `rsi6-lab02-jump-status.png`。
- 回归验证（新版本，真实点击/跳步）：
  - 05：前 22 步真实点击走完表 5-1 全部 7 组静态读数（B₁ −0.04358 V、E₁ −0.67694 V、C₁ 6.38983 V、B₂ −0.04358 V、E₂ −0.67694 V、C₂ 6.38983 V、U_Rc 11.2945 V）与打开讲义/接线/上电，随后表 5-2 差模/共模读数为 1.3048 Vpp / 0.40993 Vpp（`walk05_r6*.log`）。
  - 09：阶段跳步自动补齐实验台后，点击“找位置”一次即聚焦 DMM，手动点红表笔（913,699）→“定位当前物件”一次聚焦板面→点 V₁ 基极 B₁（574,255）放置，气泡显示实测 2.1348 V、LCD 2.135 V（DC 20V）；`rsi6-lab09-locate-once.png`、`rsi6-lab09-b1-locate-once.png`。
  - 08：跳表 8-1 U+ 得 0.000004089 V；跨到表 8-4 减法 Uo 得 −3.9866 V（阶段胶囊 5/7 正常）。
  - 01：新开页面→讲义→步骤 2“连接信号源探头”，单击“找位置”保持在桌前总览并高亮信号源探头，气泡不压目标（`rsi6-lab01-locate-once.png`）。
  - 不填表保护回归：新开 02 从任务栏直达第 313 步“提交实验报告”（约 8 秒自动补齐 13 组 capture、实验台状态完整），报告仍为空；直接提交得 0/100、57 项待复核（`rsi6-lab02-skip-submit-empty.png`）。不硬卡、不代填约束保持。
- 缓存版本：`start.js?v=rsi-delivery-11`、`runtime.js?v=rsi-wire-8`（`style.css?v=rsi-taskbar-4` 不变）；`npm run build` 成功（893.4kb），`npm run check:analog`、`npm run check:kits` 均 exit 0。
- 新增 QA 脚本：`tools/qa/lab3d/walk02.mjs`（02 真实点击全流程 walker，可分段续跑）、`fill02.mjs`（02 报告文字字段逐项真实点击填写）、`sketch02-amp.json` / `sketch02-wave.json`（报告手绘笔迹）。

## 本轮已完成（2026-12-24 08:36）
- 实验 05 不跳步完整学生路径实跑（全部真实鼠标点击）：打开讲义 → 逐根接线/拆线 → 上电 → DMM 逐点测表 5-1 七组（B₁ −0.04358、E₁ −0.6769、C₁ 6.39、B₂ −0.04358、E₂ −0.6769、C₂ 6.39、URE 11.29 V）→ 改接信号源/示波器 CH1/CH2 → 设正弦波 1 kHz/幅值 → 尾电阻差模 1.305 V、共模 0.4099 V → 经差动区 K 开关切恒流源 → 恒流源差模 1.365 V、共模 0.002217 V → 记录表自动回填 17 个实测格 + 真实键入姓名/学号/公式/预习 7 空/计算与 KCMR/思考题 + 手绘差分放大电路图 42 笔 → 提交 **100/100，0 项复核**。证据 `walk05_r7d.log`（45 actions）、`walk05_r7e.log`（10 actions）、`fill05_r7b.log`、`sketch05-diff.json`；截图 `rsi7-lab05-report-page1-fontfix.png`、`rsi7-lab05-report-page2-fontfix2.png`、`rsi7-lab05-submitted2.png`。第二轮全新重跑同样 100/100，确认四舍五入后判分不变。
- 修复记录表窄列文字被裁切：`analog-course-guide.js` 的 `recordField` 将实测数值统一为 4 位有效数字（6.39、-0.04358、-0.6769、1.305、0.000004089 等）；`original-documents.js` 的 `addField` 字号同时按格高、格宽与当前输入内容长度适配（`fitText()` 输入时实时更新），窄格（01/02/05/08/09 均存在 29–50pt 表格格）不再截断。修复前 05 表 5-1 显示 `6.3898`/`-0.043`/`-0.676`，修复后完整显示（`rsi7-lab05-report-page2-fontfix2.png`）；08 `1:3=0.000004089` 16.3px 完整（`rsi7-lab08-report-fontfix.png`）；09 表 9-1 窄格 13.6px（`rsi7-lab09-report-open.png`）。
- 回归（新构建）：08 跳到表 8-1 测 U+ 得 4.08897e-6 V、记录 `1:3=0.000004089`（`rsi7-lab08-uplus.png`）；09 跳到测 V₁ 基极 B₁ 得 2.1348 V（`rsi7-lab09-b1.png`），直达提交 219 得 0/100、38 项复核且报告值为空（`rsi7-lab09-skip-submit.png`）；01 直达提交 0/100、0/26 不代填；02 跳到表 2-1 测集电极 8.0867 V、记录 `0:17=8.087`（`rsi7-lab02-collector.png`）。
- 缓存版本：`start.js?v=rsi-delivery-13`、`runtime.js?v=rsi-report-10`（style 仍 `rsi-taskbar-4`）；`npm run build` 893.7kb，`npm run check:analog`、`npm run check:kits` 全部 exit 0。
- QA 工具：`walk02.mjs` 增加 `device`（`case:DIFF.TAIL` 尾电阻/恒流源开关）处理，成为 02/05 通用真实点击 walker；新增 `fill05.mjs`、`gen-sketch.mjs diff` 差分放大电路笔迹。


## 本轮已完成（2026-12-24 10:34）
- 实验 09 不跳步完整学生路径实跑（单次 fresh 页面，无 reload、无跳步，全部真实鼠标点击/键盘/拖拽，`walk09.mjs` 145 actions）：打开讲义 → 填预习题 0:4/0:5 → A/B 断开检查 → 6 根信号源/示波器探头逐根接线 → 发生器设正弦/幅值 → 11 个频点扫频（200/500/800/900/950/1000/1050/1100/1200/1300/2000 Hz）→ 填 0:6 与峰值 0:15 → 拔 6 根线 → 静态 +12V 跳线与上电 → 万用表逐点测 B1/C1/E1/B2/C2/E2（2.13475/7.13492/1.50767/1.40820/4.43481/0.750377 V）→ UBEQ1/2（0.654211/0.659300 V）→ 拔表笔并放回台面 → A–B 桥接/上电/CH1 输出 → 调 RP 起振 → AUTO → 测振荡 982.312 Hz / 3.50127 Vpp → 4 组并阻容改接（1:9–1:16：3.4249/1060.13、3.41588/1074.64、3.29129/691.783、3.43863/711.188）→ 拆线 → 记录闭环基准 982.312 Hz/3.50127 Vpp → 断开 A–B、接信号源与两通道 → 设 982.312 Hz/0.6111 Vpp → 测 Ui=0.305524 V、Uo=1.00978 V → CH2 改接 E₁ 测 Uf=0.305042 V → 断电拔 6 线 → DMM 切 OHM 20kΩ → 测 RF+RP=2999.08 Ω（1:22 F=0.2858、1:21 AuF=3.305）→ 记录表 0:2 手绘原理图 42 笔、0:3 公式、1:23 思考题、0:0/0:1 姓名学号 → 提交 **100/100，0 项复核**。证据 `tools/qa/lab3d/walk09_r8final2.log`；截图 `rsi8-lab09-before-submit.png`、`rsi8-lab09-submitted.png`、`rsi8-lab09-report-page0.png`、`rsi8-lab09-report-page1.png`。
- 修复本轮实跑发现的 4 个真实卡点：
  1. 09 的 `wire()` 对未接在箱上的信号源/示波器探头原先聚焦 `gen/scope`，探头落在画面外（genTip 投影 x≈2012）。`guide-course.js` `leadStation` 改为 `dmm→dmm`、其余 `home`；探头统一在桌前总览可见（genTip 918,524）。
  2. 已接在箱上的表笔/探头需要拔起或换位时，原 anchor 仍是表笔工位；聚焦万用表/面板会把已接在板面的表笔带出画面。`wire()` anchor 对 `current` 改为 `{type:'lead',id,station:'board'}`，点“找位置”回板面。
  3. 已拔下的 DMM 表笔可能被学生放在台面任何位置，固定 station 聚焦不到。`guide.js` `createGuide` 新增 `focusLead`；`main.js` `prepareGuide` 按 `state.leads` 与 `leads.leadPosition` 选择：已连接返回 false 走原工位；未连接且位于万用表旁默认停放区（`z<3.5、x 28..60、y -32..0`）聚焦 DMM；其余回桌前总览（`home`）。“找位置”与线索跳转共用。
  4. 学生拔线时若落点在箱体前缘，整根表笔按台面高度落在箱体前沿下方，笔身被箱体遮住且多根表笔叠在同一点无法拾取。`leads.js` 释放落点：若笔身（沿 +Y 伸出 `cableZ`）会探上箱面，则整支落在箱面前缘内 .6cm 并取箱面高度；随后按所有闲置表笔实际/动画目标位置以 2.6cm 间距向两侧展开（步长 3cm），避免重叠。修复后 `rsi8-lab09-pileup.png` 的堆叠消失（`rsi8-lab09-submitted.png` 可见 6 根探头在箱面前缘一字排开、单根可拾取），fresh 全程再次跑通。
- 多实验回归（新构建）：01 步骤 2 单击“找位置”仍保持桌前总览并高亮信号源探头（918,524，`rsi8-lab01-locate-probe.png`）；01 跳读 1 kHz 得 0.800047 Vrms；02 跳表 2-1 集电极 8.08665 V（`rsi8-lab02-collector.png`）；05 跳表 5-1 B₁ −0.043579 V（`rsi8-lab05-b1.png`）；08 跳表 8-1 U+ 4.08897e-6 V（`rsi8-lab08-uplus.png`）；09 全程 100/100。
- 缓存版本：`start.js?v=rsi-delivery-22`、`runtime.js?v=rsi-report-19`（style 仍 `rsi-taskbar-4`）；`npm run build` 894.4kb、`npm run check:analog`、`npm run check:kits` 均 exit 0。
- QA 工具：新增 `tools/qa/lab3d/walk09.mjs`（09 真实点击/键盘/拖拽 walker，含原理图 42 笔、报告文字字段、DMM 32 档点击、RP 拖拽/点击与 capture 轮询）。

## 待验证 / 未完成
- [x] 万用表旋钮逐档点击/拖动实测（0..31 逐档、边界钳制、拖动每 12px 一档、指针角度表、LCD 量程/OL/ACV/DIODE）。
- [x] 万用表引导 `setForGuide('dmmMode', 'V'/'OHM'/'DIODE')` 与 02/05/08/09 读数回归（09：2.1348 V；2999.1 Ω）。
- [x] 实验 01 不跳步完整学生路径实跑（逐根接线→四组读数→二极管/三极管器件测量→26 格报告填写→提交 100/100）。
- [x] 实验 02 不跳步完整学生路径实跑（逐根接线/拆线→13 组测量→59 格报告含手绘原理图/波形→提交 100/100，0 项复核）；修复“找位置”单击聚焦与表笔定位 anchor。
- [x] 实验 05 不跳步完整学生路径实跑（逐根接线/拆线→11 组测量→表 5-1/5-2 全部计算 + 预习/公式/手绘差分电路图/思考题→提交 100/100，0 项复核）；修复报告窄列文字裁切。
- [x] 实验 08 不跳步完整学生路径实跑（1361 步，真实鼠标/键盘/拖拽，从打开讲义、装芯片到 24 组直流测量、积分/微分交流测量与记录表 60 项填写，提交 100/100、0 项复核）；新增 `walk08.mjs`、`fill08.mjs`。
- [x] 09 不跳步完整学生路径实跑（220 步，真实鼠标/键盘/拖拽，从打开讲义到报告提交 100/100、0 项复核）；修复拆线落笔被箱体前缘遮挡、已接表笔换位聚焦、散落表笔重叠与单拾取。“找位置”聚焦。
- [x] 实验 08 时间线 1361 行负担：阶段分组+手风琴折叠已上线（02/05/09 一并生效）；11:30 进一步改为按阶段懒建 DOM（初始 40 节点 / 1 个步骤按钮，展开或推进到哪一阶段才建该阶段行，重绘只更新游标区间）。
- [x] 右上角任务栏重设计。
- [x] `npm run check:analog` / `npm run check:kits` 回归（本轮再次通过）。
- [x] 交付前给导师的简明使用说明与验收记录：`RSI/导师使用说明与验收记录.md`（2026-12-24 06:45）。

## 本轮已完成（2026-12-24 11:07）
- 实验 08 不跳步完整学生路径实跑（fresh 单页面 `rsi=916`，无 reload、无跳步；`walk08.mjs` 154 actions + `fill08.mjs`，全部真实鼠标点击/键盘/拖拽）：打开讲义 → 从箱旁芯片架拿夹具、夹取 µA741、插入第二组 8P、夹具放回 → 门控安全断电跳线拆接 → 装芯片 → 反相比例 11 根跳线 + 上电 + DMM 红/黑表笔接板面 → 直流可调 1 调 −0.2/0.5 V（2+7 档）测 U+/U−/Uo → 同相比例重接 6 线、调 −0.2/0.5 V → 反相加法重接 5+3 线、调两路直流源（0.3/0.2 V、−0.3/0.2 V）→ 减法重接 4+2 线、调（1/0.5 V、0.2/−0.2 V）→ 断电拆线接积分网络（10 根线）→ 6 根发生器/示波器探头逐根接线 → 方波 100 Hz/6 Vpp 测积分波形（5.9973 Vpp / 1.0955 Vpp）→ 断电改微分网络（5 根线）→ 正弦 1000 Hz/1.4142 Vpp 测微分波形（1.4102 Vpp / 19.5077 Vpp）→ 填写实验记录表 60 项（姓名/学号、手绘运放电路图 57 笔、6 条公式、理想参数与虚短虚断 6 空、24 个理论估算值、手绘积分波形 4+ 笔、误差分析思考题）→ 提交 **100/100，0 项复核**。证据 `tools/qa/lab3d/walk08_r9a..e.log`、`fill08_r9a.log`；截图 `rsi9-lab08-submitted.png`、`rsi9-lab08-report-page0-top.png`、`rsi9-lab08-report-page0-bottom.png`、`rsi9-lab08-report-page1-top.png`、`rsi9-lab08-report-page1-bottom.png`、`rsi9-lab08-before-submit.png`、`rsi9-lab08-report-open.png`。
- 08 实测记录（报告实测列，4 位有效数字自动回填）：表 8-1 U+ 0.000004089 / 0.000005679、U− 0.0009036 / 0.001255、Uo 2.01 / −4.986；表 8-2 U+ −0.1998 / 0.4995、U− −0.1989 / 0.5007、Uo −2.188 / 5.508；表 8-3 U+ 0.000003868 / 0.00000294、U− 0.001253 / 0.0009519、Uo −4.974 / 1.02；表 8-4 U+ 0.4541 / −0.1816、U− 0.4558 / −0.1806、Uo −4.986 / −3.987；表格窄列 `0.000004089` 等 4 位有效数字完整显示无裁切。全程未发现新的阻塞 bug（芯片安装、DC 旋钮点击/拖动、重接跳线、探头接线、记录表与提交均一次通过）。
- 08 跳步不代填回归（fresh `rsi=918`）：打开讲义后直接从任务栏点击第 1361 步“提交实验报告”，约 15–20 秒自动补齐 1360 步（期间 3 次轮询已到阶段 6），到提交时实验台 `power=true`、报告 `report.values` 0 项、captures 0，提交得 **0/100，58 项需要复核**（`rsi9-lab08-skip-submit-empty.png`、`tmp-skip8.log`），确认跳步不自动填报告。
- 回归（新构建 `npm run build` 894.4kb）：01 跳读 1 kHz 得 [1000,1000,2.2629,0.800047,1,0.800047]（`rsi9-lab01-read1k.png`）；02 跳表 2-1 集电极 8.08665 V（`rsi9-lab02-collector.png`）；05 跳表 5-1 B₁ −0.043579 V（`rsi9-lab05-b1.png`）；09 跳测 V₁ 基极 B₁ 2.1348 V（`rsi9-lab09-b1.png`）；`npm run check:analog`（01 0.800 Vrms；02 8.087 V；05 1.2646 Vpp；08 六配置通过；09 733.2 Hz/100k 753.6 Hz）、`npm run check:kits` 均 exit 0。
- QA 工具新增：`tools/qa/lab3d/walk08.mjs`（08 真实点击/键盘/拖拽 walker，含 `doChip`、capture 等待轮询、DC 旋钮 130 步上限、任意跳步等待）、`tools/qa/lab3d/fill08.mjs`（08 报告 60 项真实填写、两幅手绘 SVG、提交与结果核对）。
- 风险/遗留：08 仍为 1361 行全量 DOM（仅视觉折叠）与深跳自动补齐约 15–20 秒（均为可选优化，不阻塞）；无新阻塞 bug。main 仍 `03cbbf6` 未动未推。

## 本轮已完成（2026-12-24 11:30）
- 时间线按阶段懒建 DOM（`guide-timeline.js`）：带阶段的 ≥60 步课程（02/05/08/09）初始只建阶段组头和当前阶段步骤行；点击组头/推进/跨组时才 `ensureGroupRows()` 创建该阶段行并插入到下一组头之前；手动展开组头时自动把该组头滚到列表顶部；状态重绘在首次渲染/锁定或完成态翻转时全量刷新，平时只刷新游标附近区间，避免深跳时每步遍历 1361 行。08 首屏 `.guide-timeline *` 从 **6840 → 40 节点**（li 1368 → 8，步骤按钮 1361 → 1），`scrollHeight` 保持 302；手动展开阶段 6 只新增 110 行（总 590 节点）；深跳后 7 组 1361 行与当前高亮/计数全部正确。证据 `rsi10-before-lazy-lab08.png`、`rsi10-after-lazy-initial-lab08.png`、`rsi10-lazy-phase6-open-scrolled.png`、`rsi10_lab08.log`、`tmp-reg10.log`。
- 修复 4 位步骤编号被裁切：`.guide-step-number` 原固定 22px 宽，实验 08 第 1000–1361 步共 112 行数字 `scrollWidth 27 > clientWidth 22`，界面只显示前 3 位（如 `1361` 显示成 `136`）。改为 `min-width:22px; width:auto; padding:0 3px; flex:0 0 auto`，复测全 1361 行 `clippedCount=0`，`1361` 徽章 33/33 完整显示（`rsi10-lab08-submit-4digit.png`、`rsi10-lab08-skip-submit-result.png`）。
- 回归：实验 01 fresh 不跳步全程 `walk01.mjs` 再次 **100/100、26/26**（`walk01_r10.log`、`rsi10-lab01-submitted.png`）；02 展开阶段后从真实时间线点击表 2-1 测集电极得 8.08665 V（DC 20V，`rsi10-lab02-collector.png`）；05 表 5-1 B₁ −0.043579 V（`rsi10-lab05-b1.png`）；09 测 V₁ 基极 B₁ 2.1348 V（`rsi10-lab09-b1.png`）；08 深跳第 1361 步提交仍为 **0/100、58 项复核**、报告不代填（`rsi10-lab08-skip-submit-result.png`），跳转约 22 秒到阶段 6、全程约 25 秒。
- 缓存版本：`style.css?v=rsi-taskbar-5`、`start.js?v=rsi-delivery-23`、`runtime.js?v=rsi-timeline-20`；`npm run build` 895.2kb、`npm run check:analog`（01 0.800 Vrms；02 8.087 V；05 1.2646/0.0001 Vpp；08 六配置通过；09 733.2/100k 753.6 Hz）、`npm run check:kits` 均 exit 0。
## 环境
- 静态服务：http://127.0.0.1:8765 （apps/lab3d）
- QA daemon：8794，profile-sky2（`tools/qa/lab3d/daemon.mjs`）
- QA 命令：`tools/qa/lab3d/ctl.mjs`，临时 JSON 放 `tools/qa/lab3d/tmp-q.json`
- 截图输出：`tools/qa/lab3d/shots/`

## 本轮已完成（2026-12-24 13:20）— 用户当面 8 项
- ① 示波器/函数发生器控件拾取修复（`devices.js` `add()`：`flat=top&&station==='dmm'`，仅平放万用表保持水平拾取面；scope/gen/psu 竖直拾取面 `rotation.x=π/2 + rotation.z=stationAngle`；旋钮热区 pad +0.12cm、按键 +0.09cm。`main.js` `pointerdown` 新增 `panelLock`：聚焦仪器时按在该仪器外框内不死转视角；`pointermove` 仅 dial 拖动；`pointerup` 非 dial 控件位移时 cancel）。实测聚焦示波器 ch1/ch2/run/auto/scale1/timebase/pos1 与发生器 waveform/genOn/frequency 的真实鼠标点击、拖动全部生效且相机不动；修复前示波器 ch1 列拾取矩形仅 2–17px 高，修复后 652–702×410–442（热区 50×32px）。
- ② 默认视角拉近更俯视：`main.js` `homePos (1,-98,57.5)`、`homeTarget (-2.5,-2,6)`。
- ③ 点万用表正对表盘：`focusStation('dmm')` 近垂直俯视（`+y -0.19d, +z 0.982d`，距离 ×1.24）；截图 `rsi11-02-dmm.png` LCD「DC 20V」居中。
- ④ 万用表左移靠近电路箱：`layout.js` dmm center `[35.8,-18.8,.1]`（左移 6.5cm）；`leads.js` 停放点同步左移（dmmRed 51.4→45.4、dmmBlack 31.6→25.6）；`focusLead` 停放判定改 x22–54/y-37..0。
- ⑤ 引导气泡去头像只留文字：`guide.js` 删除气泡 `.guide-avatar` 及 `createAvatar` 调用（结果核对框 `dialog.guide-result` 头像也一并删除，不再显示 "~"）；`style.css` 气泡重排（圆角 20px、内边距 11×16、行高 1.62、字号 clamp 14.5–18px、1.62 字距），结果核对框改蓝黑玻璃主题（圆点 + 22px 标题、深色列表按钮、蓝色主按钮）。
- ⑥「帮我做这一步」每步常显可点、连点可做完实验：`guide-assist.js` 重写 `completeStep/auto`，`canAuto:true` 常显；task 打开讲义并自动关闭记已读；capture 轮询；report/openReport 调 `completeReport`（09 逐格、01 `setCell`、02/05/08 整表通过 `report-answers.js`，姓名学号 `manualReportField` 跳过）；submit 评分。`guide-timeline.js` 按钮常驻、执行中显示「正在做…」。新增 `apps/lab3d/game/report-answers.js`。
- ⑦ 视角灵敏度：`main.js` `initViewSettings()` 生成 `dialog#lab-settings-dialog.lab-settings`（按钮「视角设置」：orbit 0.4–2.5、zoom 0.5–2、恢复默认、完成），`viewSettings{orbit,zoom}` 持久化 `localStorage['analog-lab-view-settings-v1']`。实测 orbit 1.0 拖 100px → 转角 12.03°，2.5 → 30.08°（2.5×）；重载保留、恢复默认回 1/1。
- ⑧ 报告与讲义靠近并朝用户：`original-documents.js` 新增 `placeFacing/paperAxes/buildEasel`（斜放立架：深色背板 + 木脚 + 撑杆）。讲义 `scale=.68,tilt=60,pan=8,bottom(-63,12,1.02)` → 屏幕 box `[11,205,173,420]`；报告 `scale=.72,tilt=58,pan=12,bottom(-36,-34,1.02)` → box `[52,437,292,756]`；两者完整可读、不挡电路箱与 PSU 显示；点击纸面分别打开讲义/记录表阅读器；`focusReport()` 沿 `report.normal` 正对（`rsi11-focus-report.png`）。
- 验证（缓存版本 `rsi-view-18`，runtime 927.4kb）：
  - 「帮我做这一步」全程连点驱动 5 实验均 **100/100**：01 92 次点击 26/26；02 78–79 次 100/0 复核；05 63 次 100/0 复核；08 168 次 100/0 复核（约 100s）；09 150 次 100/0 复核。
  - 跳步不代填：09 从时间线直达第 220 步「提交实验报告」，前置自动补齐后 `report.values=0`，直接提交可完成（0/100、38 项复核）→ 不硬卡、不代填约束保持。
  - 结果核对框：lab02 在新 CSS 下 header 仅 `<h2>实验报告核对</h2>`，无 "~"（`rsi11-result-clean2.png`）。
  - `npm run build` 927.4kb、`npm run check:analog`（01 0.800 Vrms/二极管 0.652V；02 8.087V；05 1.2646/0.0001Vpp；08 六配置通过；09 733.2Hz/100k 753.6Hz）、`npm run check:kits` 全部 exit 0。
  - 截图：`rsi11-home-09.png`（09 总览：气泡纯文字、讲义/报告立放朝向用户、万用表左移）、`rsi11-home-final.png`、`rsi11-focus-report.png`、`rsi11-02-dmm.png`、`rsi11-02-scope.png`、`rsi11-settings.png`、`rsi11-result-clean2.png`。
- 遗留风险：① 02 首次自动驱动曾偶发 96/100（表 2-2 第 1 行 Uo/Au），300ms 间隔重跑两次 100，偶发原因未复现；② 总览中气泡对讲义右侧约 45px 轻微重叠（可接受）；③ 本轮未重跑 5 实验手动 walker 全流程（前序轮 5 实验不跳步 100/100 已通过），下轮优先用 walk01/02/05/08/09 在新拾取面/默认视角/文档布局下回归；④ main 仍 `03cbbf6` 未动未推。

## 用户回退（2026-12-24 13:45）— 报告/讲义恢复原摆放
- 应用户要求「快速把实验报告和实验讲义这两个改动回退，保持是之前那个版本」：`original-documents.js` 回退到 `3a3ce0e` 版本（删除 placeFacing/paperAxes/buildEasel 立架与缩放/倾斜/平移，讲义回 `position(-79.1,20.7,6.45), rotation.x=20°`、报告回 `position(-65,-16,.48), rotation.z=.05`，删除所有立架网格），仅保留「帮我做这一步」需要的非视觉接口 `normal / setCell / readyField / fieldBox`；`main.js` `focusReport()` 恢复旧算法（`add(0,-distance*.16,distance)`，distance ×1.12）。其余 7 项改动不动。
- 验证（缓存 `rsi-view-19`，runtime 925.9kb）：lab02 首屏截图 `rsi12-docs-reverted-lab02.png` 报告/讲义回旧桌面平放位置；`report.surface.position (-65,-16,.48)`、`rotation.z .05`、`normal (0,0,1)`；默认视角 `cam (1,-98,57.5)`、灵敏度 `{orbit:1,zoom:1}`、帮我做这一步按钮常显；lab01 连点驱动 91 次点击仍 **100/100、26/26**（setCell 路径正常）；`npm run build` 成功。main 仍 `03cbbf6` 未动未推。



## 本轮已完成（2026-12-24 14:08）
- 自动演示 / 「帮我做这一步」演示升级（用户当面确认并说「开工」）：新增 `game/demo-cursor.js` + `style.css` 光标演出层（屏幕光标箭头、按下缩放与点击水波纹、目标孔位双光圈（起点青色/终点琥珀色）、SVG 随光标拖出的引线、落点闪光）；只在自动演示和「帮我做这一步」运行时显示，手动模式与会话结束即隐藏（`pause`/`end`/`auto` 结束均 `hideCursor`）。
- 镜头随动作切换（通病全实验统一）：`main.js` 新增 `focusWiring(points)`，接线（表笔/探头/跳线）时把电路箱与该线两个端点（含停在桌上的万用表探针/探头）一起框进画面；`guide-assist.js` 的 `performStep` 不再把镜头锁死在万用表：`lead/patch` → 接线视角，`setting/casePower/chip/adjust/device` → 对应仪器（gen/scope/dmm/board），`capture` → 读数仪表（dmm/scope），`report` → 记录表（record），`task` → 保持当前/总览并点讲义；去掉 `assist.apply` 内部强制 `focusStation`（避免执行瞬间把镜头拉回万用表）。
- 动作演出：接线/跳线 = 光标移到起点→光圈→点击→拖出引线→移到目标孔→光圈→点击→接通（拆线/拔表笔点端点）；旋钮/档位/开关/芯片 = 移到控件→光圈→点击；读数 = 移到仪表屏幕→光圈→停顿读表→点击记录；记录表 = 落到纸面再填写；连续调节（DC 旋钮/AUTO SET）光标停在控件上逐次点按。
- 节奏：自动演示慢速（接线单步约 2.5–3.5s、读数停顿约 0.7s），「帮我做这一步」更快（约 0.8–1.5s/步）但保留光标可见；可暂停（隐藏光标）/继续/退出还原工作台；点一次只完成当前一步，执行中连点排队继续下一步；修复 `openReport` 步骤在助手模式下未调用 `completeReport` 导致 02/05/08 停在“填写实验记录表”的问题；`settled` getter 误当函数调用已修。
- 约束回检：不恢复独立 Skydive 教学层；不硬门禁；跳步不代填报告；姓名学号仍不代写；报告/讲义保持用户 13:45 回退后的桌面平放（未改）；万用表/示波器等交互未回退。
- 验证（`rsi-view-24`，runtime 936kb，`npm run build` exit 0）：`帮我做这一步` 连点驱动 5 实验全部 **100/100、0 项复核**（01 100/100·26/26；02 100/100；05 100/100；08 100/100；09 100/100），全程带光标/镜头演出；自动演示 lab02 85s 监视确认镜头 `board(接线) → dmm(读表) → board → dmm → board(拔表笔) → gen(设 Vpp) → scope(读数) → gen → scope` 平滑切换、可暂停/继续/退出并恢复总览（`rsi14-mon-02-*.png`、`rsi14-demo-02-*.png`）；lab01 自动演示 75s 监视确认 `board → gen → scope → record(记录) → gen → scope → record`，退出恢复首页（`rsi14-mon-02-stopped.png`、`rsi14-quick-05-paused/resumed.png`）；单次点击「帮我做这一步」只推进当前一步（05：打开讲义后停在接通 +12V）、暂停隐藏光标、继续接着演示、退出回总览。
- QA 脚本：`tools/qa/lab3d/tmp-drive.mjs`（helper/demo 驱动）、`tmp-monitor.mjs`（自动演示镜头/光标监视截图）、`tmp-quick.mjs`（单击/暂停/继续/退出）。`npm run check:analog`、`npm run check:kits` 均 exit 0。main 仍 `03cbbf6` 未动未推。
- 风险/遗留：helper 连点驱动点击次数变多（演出耗时所致，实际步骤不变）；暂停后恢复会重新对准当前工位；汇总未见阻塞 bug。
