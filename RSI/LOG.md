# LOG — Lab3D RSI

## 2026-12-24 01:50
- 用户确认开启每 30 分钟持续 RSI 定时任务，目标明天交付导师。
- 建立本地分支 `rsi/lab3d-delivery-20261224`，提交当前进度 `05a4a3a`，打本地 tag `backup-lab3d-rsi-20261224-0145`；main 保持 `03cbbf6` 未动、未推送。
- 当前已验证：万用表横放、32 档拨盘、探针移至台面两侧、表笔线不再压表盘（截图 `dmm-dial-new5.png`），构建通过。
- 下一轮从 QUEUE P0 开始：逐档测试万用表旋钮 + 实验 02 实跑；随后开始前端三项改造。

## 2026-12-24 02:20
- 完成前端两项：左上角实验导航组件重做（返回按钮/实验徽章/标题模式/操作指南）；进入软件按键教学整页重写（蓝黑主题，去绿色，7 步编号卡片+标签+键帽+文案）。
- 修复缓存问题：`start.js` 内 runtime 导入版本从 `surface-chip-holder-4` 升到 `rsi-delivery-1`，避免旧 runtime 覆盖新导航文案。
- 验证：`npm run build` 通过；`npm run check:analog` exit 0；`npm run check:kits` exit 0；QA 截图 `rsi-nav-after3.png`、`rsi-guide-after3.png`、`rsi-after-close.png` 确认布局正常、无重叠、操作指南可开可关。
- 未完成：右上角任务栏重设计、万用表全档位/拖动实测、5 实验实跑。

## 2026-12-24 01:48
- 已创建本地定时任务「模电 3D 实验室 RSI 打磨」：每小时 :15 触发（平台最短间隔 1 小时，故由 30 分钟调整为 1 小时），下次 2026-12-24 02:15，本地电脑运行。
- 首次实测万用表旋钮：真实点击 `dmmMode` 一次，`dmmIndex` 7→8（V/200V），再次点击 8→9（V/1000V），指针随档位转动，tooltip 显示“万用表量程·拖动或点击调节”；截图 `dmm-dial-click-test.png`。点击逐档正常。
- 备份：`backup-lab3d-rsi-20261224-0145`；分支 `rsi/lab3d-delivery-20261224`；main 仍 `03cbbf6`，未 push。

## 2026-12-24 03:15
- 重设计右上角任务栏（`style.css`）：蓝黑玻璃面板、气泡标题、进度胶囊、分段进度条、独立滚动步骤框、三键控制条、当前步骤区、主操作按钮高亮；折叠态隐藏进度胶囊并调宽到 245px，标题不裁切。
- 优化步骤列表滚动（`guide-timeline.js`）：`center()` 改为仅在当前行超出可视范围时滚动，去掉首尾 122px 空白；首屏可见 6 步；步骤按钮加 `title`。
- 缓存版本升级：`style.css?v=rsi-taskbar-2`、`start.js?v=rsi-delivery-2`、`runtime.js?v=rsi-delivery-2`；`npm run build` 通过。
- QA 验证（实验 02，1440×900）：`rsi-taskbar-1.png` 正常无溢出；点击第 9 步成功跳到“接通 箱内 +12 V ↔ 单管区 +UCC”且前 8 步自动补齐并标记已完成（`rsi-taskbar-browse.png`）；“下一步”推进到“打开总电源”（`rsi-taskbar-next.png`）；折叠 245px 标题完整（`rsi-taskbar-collapsed2.png`）。
- `npm run check:analog`、`npm run check:kits` 均 exit 0。
- 遗留：万用表全档位/拖动、5 实验真实学生路径实跑待下一轮。
## 2026-12-24 04:40
- 万用表 32 档旋钮/指针/LCD 本轮闭环：逐档点击 0→31 与边界钳制通过；拖动 ±120/−60px 分别换 10/5 档；重排 `DMM_DIAL`（ACA/nS 顺序对齐印刷面板）、新增 `DMM_ANGLES` 32 档角度表；重写 LCD 绘制（768×512 下量程标签右对齐 x=730/字号 46，补单位/ACV/ACA/A/CONT/DIODE）。
- 修复引导压屏：DMM 读数目标环下移 50px 到 LCD 下沿；聚焦万用表时气泡保护区扩至整机、目标不可见时固定最左；阶段胶囊改“阶段 2/7 · …”并加省略号截断（`rsi-taskbar-lab08.png` 确认不压折叠按钮）。
- 读数值实测：实验 02 集电极 8.087 V（`rsi-dmm-lab02-c3.png`）；断电 OHM 20kΩ 档显示 `OL kΩ`（`rsi-dmm-lab02-ohm2.png`）；DIODE `OL`（`rsi-dmm-lab02-diode2.png`）；ACV 750V~ `0.000 V`（`rsi-dmm-lab02-acv2.png`）；实验 05 B₁ −0.0436 V（`rsi-dmm-lab05-b1.png`）；实验 08 反相比例 U+ 0.0000 V（`rsi-dmm-lab08-uplus.png`）。
- 缓存版本：`style.css?v=rsi-taskbar-3`、`start.js?v=rsi-delivery-6`、`runtime.js?v=rsi-dmm-4`；`npm run build`、`check:analog`、`check:kits` 全部通过。
- 风险：实验 08 时间线 1361 行，步骤列表 DOM 重、浏览成本高；下轮考虑按测量任务折叠/合并重复拆接线步骤，并继续 09 与 5 实验完整实跑。

## 2026-12-24 05:35
- 时间线阶段分组 + 手风琴（guide-timeline.js + guide.js 传 phases + style.css）：02/05/08/09 长流程按阶段折叠（组头显示阶段名 + 已完成/总数，当前组自动展开、跨组自动收起仅自动打开的组、手动展开的组保持打开）；01（42 步）保持平铺。实验 08 首屏从 1361 行降为 302px 滚动高，首屏仅 1 组头 + 当前组步骤，`下一步`跨组正常，跳转表 8-1 U+ 只展开阶段 2（可见 319 行）；截图 rsi4-lab08-groups.png、rsi4-lab08-accordion.png。
- 09 清理重复步骤：移除阶段 4 重复的 osc-remove-meter-red/black，时间线 222 → 220，红/黑表笔拔下各 1 次；8 组结构正常。
- 09 实跑：测量 V₁(B₁) 2.1348 V；R_F+R_P 2999.1 Ω（OHM 20kΩ）；绘制原理图 SVG 拖拽一笔写入 0:2 并推进；公式 0:3 / 思考题 0:23 / 姓名 0:0 / 学号 0:1 填写并推进；提交弹成绩框（0/100，38 项待复核，报告未被代填）。
- 5 实验回归：01 示波器 1 kHz 0.800 Vrms（CH1 Vpp 2.263 V，毫伏表 0.80005 V）→ 提交可完成（0 报告值）；02 8.0867 V 记录 0:17 → 提交步 313；05 −0.043579 V 记录 1:1 → 提交步 232；08 表 8-4 减法 Uo −3.9866 V；全部可直达/跳过/不填表提交。02 帮做一步只完成当前一步；自动演示 3.5s 仍在镜头移动阶段，慢速正常。
- 缓存版本：style.css?v=rsi-taskbar-4、start.js?v=rsi-delivery-7、runtime.js?v=rsi-groups-3；build / check:analog / check:kits 全部 exit 0。
- 风险/遗留：不跳步从第一根线逐根接线的长路径尚未全程手动重跑（下轮继续轮换）；实验 08 静态仍创建 1361 个步骤节点（视觉已折叠，DOM 量后续可懒建）。

## 2026-12-24 06:45
- 实验 01 不跳步完整学生路径实跑（真实鼠标，无跳步）：6 根导线/表笔逐根接线 → 信号源 1k/100/10k/50k（0.800 Vrms、0.200 Vrms、1.000 Vpp、3.000 Vpp）→ 示波器/毫伏表读数 → DMM 旋钮从 DC 20V 逐档点到 DIODE → 二极管 0.652 V / OL、三极管 OL/0.6778/OL/OL/0.6676/OL（判定 B=2、NPN、硅）→ 26 格报告逐格填写 → 提交 **100/100（26/26，0 错）**。证据 `walk01_r5.log`、`walk01_r5c.log`。
- 修复实跑发现的视觉缺陷：红表笔停在 DMM 右侧时松弛导线鼓向表身、从面板右下角上方绕过（`rsi5-lab01-diode-step.png`）。`leads.js` `rope()` 对 clearDmm 表笔把松弛环方向改为朝外+朝台面前方；修复后红线从插孔向下绕到台面（`rsi5-dmm-park-fixed.png`、`rsi5-dmm-park-fixed-crop.png`），实测点选红表笔与接到二极管 A 仍正常。
- 09 静态工作点手动补测：手动点红表笔 + 找位置 + 点 V₁ 基极 B₁，气泡显示实测 2.1348 V，DMM 聚焦 LCD 2.135 V（DC 20V）。截图 `rsi5-lab09-red-placed.png`、`rsi5-lab09-b1-focus.png`。
- 02/05/08 回归：02 集电极 8.0867 V（`rsi5-lab02-collector.png`）；05 B₁ −0.04358 V（`rsi5-lab05-b1.png`）；08 表 8-1 U+ 0.000004089 V（`rsi5-lab08-uplus.png`）；表笔走线不再压表身，阶段分组显示正常。
- 缓存版本：`start.js?v=rsi-delivery-8`、`runtime.js?v=rsi-wire-5`；`npm run build`（893.5kb）、`npm run check:analog`、`npm run check:kits` 全部 exit 0。
- 新增 `RSI/导师使用说明与验收记录.md`（启动、界面操作、万用表、5 实验要点、验收证据、已知边界）；QA `walk01.mjs` 适配 32 档与表笔拾取。
- 风险/遗留：02/05/08/09 尚未从第一根线逐根手动走完全程（当前为 09 手动接线补测 + 关键读数/报告提交回归）；实验 08 DOM 仍全量创建（可选优化）。main 仍 `03cbbf6` 未动未推。

## 2026-12-24 07:55
- 实验 02 不跳步完整学生路径实跑（全部真实鼠标点击、无跳步/无自动化捷径）：打开讲义 → 逐根拆线/接线（patch on/off、拾取并放置 DMM/信号源/示波器探头）→ 上电 → DMM 切 DC 20V → 信号源 keypad 设频/幅值 → CH1/CH2 与示波器开关 → 13 组 capture 全部完成（表 2-1 2.46438/8.08665/1.80667 V；表 2-2 三组 Ui/Uo；表 2-3 四组负载；表 2-4 Ri 7.51014 kΩ/Ro 2.36498 kΩ；表 2-5 削顶 2.70/9.88 Vpp）→ 记录表 59 个值键（实测自动回填 + 真实键入公式/预习/估算/思考题 + 46 笔原理图 + 2 笔 ui/uo 反相波形）→ 提交 **100/100，0 项复核**。证据 `walk02_r6a/b/c/d.log`、`rsi6-lab02-report-page2.png`、`rsi6-lab02-submitted.png`。
- 修复实跑缺陷 1：步骤“拿起万用表黑/红表笔”在板面视角下表笔落在任务栏/气泡下方（1298,653），原“找位置”点第一次只改标签不移动镜头。`guide.js` 新增 `focusRef(ref)`（task→task；lead→工位非 home/task/record 则聚焦该工位，否则 home；port→board；report→record；control/display→station 或 home）；`locate.onclick` 改为单击即 `forced=true; linger=null; layoutDirty=true; focusRef(step.anchor); flash(...)`；`jumpToCue` 复用 `focusRef`。
- 修复实跑缺陷 2：未连接表笔 anchor.station 原固定 `home`，DMM 探针在板面视角常被任务栏遮挡、定位也不清；`analog-course-guide.js` 改为 DMM 表笔 `'dmm'`、信号源/示波器探头 `'home'`（聚焦 gen 会把桌上探头挤出屏幕，hard home 时全部可见）、已握持/改线仍 `'board'`。
- 修复体验缺陷 3：`guide.js` 跳步快进期间向任务栏状态行显示“正在补齐前面步骤的实验台状态与读数…”，避免 08 等长流程跳步时看似卡死；`rsi6-lab02-jump-status.png` 确认单行不溢出。
- 回归（新构建、真实点击/跳步）：05 前 24 步真实点击走完表 5-1 全部 7 组与表 5-2 差模/共模（−0.04358 V、1.3048 Vpp、0.40993 Vpp）；09 单击“找位置”直接聚焦 DMM，手动放红表笔到 V₁ 基极 B₁ 得 2.1348 V，LCD 2.135 V（`rsi6-lab09-locate-once.png`、`rsi6-lab09-b1-locate-once.png`）；08 表 8-1 U+ 0.000004089 V、表 8-4 减法 Uo −3.9866 V；01 步骤 2 单击找位置保持 home 并高亮信号源探头（`rsi6-lab01-locate-once.png`）；新开 02 直达提交自动补齐 13 组 capture 但报告为空，提交 0/100、57 项待复核（`rsi6-lab02-skip-submit-empty.png`）。
- 缓存版本：`start.js?v=rsi-delivery-11`、`runtime.js?v=rsi-wire-8`（`style.css?v=rsi-taskbar-4` 不变）；`npm run build`（893.4kb）、`npm run check:analog`、`npm run check:kits` 全部 exit 0。
- 新增 QA：`tools/qa/lab3d/walk02.mjs`、`fill02.mjs`、`sketch02-amp.json`、`sketch02-wave.json`。
- 风险/遗留：05/08/09 尚未从第一根线不跳步走完全程；08 从开头直接跳到阶段 5 的 1248 步需约 30–60 秒自动补齐（已有状态提示，可后续优化等待间隔）；08 DOM 仍全量创建 1361 行（视觉折叠）。main 仍 `03cbbf6` 未动未推。

## 2026-12-24 08:36
- 实验 05 不跳步完整学生路径实跑（全部真实鼠标点击、无跳步）：打开讲义 → 逐根接线/拆线 → 上电 → DMM 逐点测表 5-1 七组静态（B₁ −0.04358 V、E₁ −0.6769 V、C₁ 6.39 V、B₂ −0.04358 V、E₂ −0.6769 V、C₂ 6.39 V、URE 11.29 V）→ 改接信号源/示波器 CH1/CH2 → 设 1 kHz 正弦与幅值 → 尾电阻差模 1.305 V / 共模 0.4099 V → 差动区 K 开关切恒流源支路 → 恒流源差模 1.365 V / 共模 0.002217 V → 记录表自动回填 17 个实测格 + 真实键入姓名/学号/公式/预习 7 空/ICQ 0.565 mA、IBQ 4.358 μA、UCEQ 7.067 V、Uo/Au/KCMR/思考题 + 手绘差分放大电路 42 笔 → 提交 **100/100，0 项复核**。改完舍入后全新重跑 55 actions 再次 100/100；证据 `walk05_r7d.log`（45 actions）、`walk05_r7e.log`（10 actions）、`fill05_r7b.log`、`sketch05-diff.json`；截图 `rsi7-lab05-report-page1-fontfix.png`、`rsi7-lab05-report-page2-fontfix2.png`、`rsi7-lab05-submitted2.png`。
- 修复记录表窄列裁切：`analog-course-guide.js` `recordField` 实测数值统一 4 位有效数字（6.39、-0.04358、-0.6769、1.305、0.000004089 等，判分容差远大于舍入）；`original-documents.js` `addField` 字号按格高、格宽与当前输入内容长度自适应（`fitText()` 输入时实时更新）。修复前表 5-1 窄格显示 `6.3898`/`-0.043`/`-0.676`，修复后完整显示（`rsi7-lab05-report-page2-fontfix2.png`）；08 `1:3=0.000004089` 16.3px 完整（`rsi7-lab08-report-fontfix.png`）；09 表 9-1 窄格 13.6px（`rsi7-lab09-report-open.png`）。
- 回归（新构建）：08 跳到表 8-1 测 U+ 得 4.08897e-6 V、记录 `1:3=0.000004089`（`rsi7-lab08-uplus.png`）；09 跳到测 V₁ 基极 B₁ 得 2.1348 V（`rsi7-lab09-b1.png`），直达提交 219 得 0/100、38 项复核且报告值为空（`rsi7-lab09-skip-submit.png`）；01 直达提交 0/100、0/26 不代填；02 跳到表 2-1 测集电极 8.0867 V、记录 `0:17=8.087`（`rsi7-lab02-collector.png`）。
- QA 工具：`walk02.mjs` 增加 `device`（`case:DIFF.TAIL`）处理；新增 `fill05.mjs`、`gen-sketch.mjs diff`。
- 缓存版本：`start.js?v=rsi-delivery-13`、`runtime.js?v=rsi-report-10`（style 仍 `rsi-taskbar-4`）；`npm run build` 893.7kb、`npm run check:analog`、`npm run check:kits` 全部 exit 0。
- 风险/遗留：08/09 尚未从第一根线不跳步走完全程（08 1361 步、09 220 步，下轮优先 09）；08 深跳等待 30–60 秒与全量 DOM 仍为可选优化。main 仍 `03cbbf6` 未动未推。

## 2026-12-24 10:34
- 实验 09 不跳步完整学生路径实跑（fresh 单页面、无 reload/无跳步，`walk09.mjs` 145 actions，全部真实鼠标点击/键盘/拖拽）：打开讲义 → 填 0:4/0:5 → A/B 断开检查 → 6 根探头逐根接线 → 正弦/幅值 → 11 频点扫频（200/500/800/900/950/1000/1050/1100/1200/1300/2000 Hz）→ 填 0:6/0:15 → 拔 6 线 → +12V 跳线上电 → 静态 6 点（2.13475/7.13492/1.50767/1.40820/4.43481/0.750377 V）与 UBEQ1/2（0.654211/0.659300 V）→ 拔表笔 → A–B 桥接/起振/AUTO → 振荡 982.312 Hz、3.50127 Vpp → 4 组并阻容（3.4249/1060.13、3.41588/1074.64、3.29129/691.783、3.43863/711.188）→ 闭环基准 982.312 Hz/3.50127 Vpp → 断 A–B 接信号源/两通道，982.312 Hz/0.6111 Vpp → Ui 0.305524 V、Uo 1.00978 V、Uf 0.305042 V → 断电拔线 → OHM 20kΩ 测 RF+RP 2999.08 Ω（1:21 AuF 3.305、1:22 F 0.2858）→ 手绘原理图 42 笔、公式、思考题、姓名学号 → 提交 **100/100，0 项复核**。证据 `walk09_r8final2.log`、截图 `rsi8-lab09-before-submit.png`、`rsi8-lab09-submitted.png`、`rsi8-lab09-report-page0.png`、`rsi8-lab09-report-page1.png`。
- 修复 4 个真实卡点：① `guide-course.js` `leadStation` 对发生器/示波器探头改为 `home`（原聚焦面板时 genTip 投影 x≈2012 在画面外）；② `wire()` anchor 对已接在箱上的表笔/探头改为 `station:'board'`（换位/拔起时“找位置”回板面）；③ `guide.js` 新增 `focusLead`，`main.js` `prepareGuide` 按 `state.leads`/`leads.leadPosition` 选择聚焦 DMM（表旁默认停放区）或 `home`，解决拔下表笔落在台面别处找不到；④ `leads.js` 释放落点：若笔身（沿 +Y 伸出 `cableZ`）会探上箱面则整支落在箱面前缘内 .6cm、取箱面高度；再按所有闲置表笔实际/动画位置留 2.6cm 间距向两侧展开（步长 3cm），解决 6 根探头在箱体前缘下重叠无法单根拾取。修复后 `rsi8-lab09-pileup.png` 堆叠消失，`rsi8-lab09-submitted.png` 可见 6 根探头在箱面前缘一字排开；fresh 全程重跑成功。
- 回归（新构建）：01 步骤 2 单击找位置保持桌前总览并高亮信号源探头（918,524，`rsi8-lab01-locate-probe.png`）；01 跳读 1 kHz 得 0.800047 Vrms；02 表 2-1 集电极 8.08665 V（`rsi8-lab02-collector.png`）；05 表 5-1 B₁ −0.043579 V（`rsi8-lab05-b1.png`）；08 表 8-1 U+ 4.08897e-6 V（`rsi8-lab08-uplus.png`）。
- 缓存版本 `start.js?v=rsi-delivery-22`、`runtime.js?v=rsi-report-19`（style 仍 `rsi-taskbar-4`）；`npm run build`（894.4kb）、`npm run check:analog`、`npm run check:kits` 全部 exit 0。
- 新增 QA `tools/qa/lab3d/walk09.mjs`；`RSI/导师使用说明与验收记录.md` 已补 09 全程与落笔/找位置修复。
- 风险/遗留：08 尚未从第一根线不跳步全程实跑（已跳步核对 U+ 4.08897e-6 V）；08 深跳 30–60 秒等待与 1361 行 DOM 全量创建仍为可选优化；无新阻塞 bug。main 仍 `03cbbf6` 未动未推。

## 2026-12-24 11:07
- 实验 08 不跳步完整学生路径实跑（fresh 单页面 `rsi=916`，无 reload/无跳步；`tools/qa/lab3d/walk08.mjs` 154 actions + `fill08.mjs`，全部真实鼠标点击/键盘/拖拽）：打开讲义 → 芯片架拿夹具/夹取 µA741/插入第二组 8P/放回夹具 → 断电拆跳线（门控安全）→ 反相比例 11 线 + 上电 + DMM 接板面 → 直流源调 −0.2/0.5 V 测 6 点 → 同相比例重接 6 线调 −0.2/0.5 V 测 6 点 → 反相加法重接 8 线调（0.3/0.2 V、−0.3/0.2 V）测 6 点 → 减法重接 6 线调（1/0.5 V、0.2/−0.2 V）测 6 点 → 积分网络 10 线 + 6 根探头，方波 100 Hz/6 Vpp 得 5.9973/1.0955 Vpp → 微分网络 5 线，正弦 1000 Hz/1.4142 Vpp 得 1.4102/19.5077 Vpp → 报告填写 60 项（姓名学号、手绘运放电路图 57 笔、6 条公式、6 个预习空、24 个理论估算、手绘积分波形、误差分析思考题）→ 提交 **100/100，0 项复核**。证据 `walk08_r9a..e.log`、`fill08_r9a.log`；截图 `rsi9-lab08-submitted.png`、`rsi9-lab08-report-page0-top/bottom.png`、`rsi9-lab08-report-page1-top/tables/bottom.png`、`rsi9-lab08-before-submit.png`、`rsi9-lab08-report-open.png`。
- 08 实测结果自动回填报告（4 位有效数字，窄列完整）：表 8-1 U+ 0.000004089/0.000005679、U− 0.0009036/0.001255、Uo 2.01/−4.986；表 8-2 −0.1998/0.4995、−0.1989/0.5007、−2.188/5.508；表 8-3 0.000003868/0.00000294、0.001253/0.0009519、−4.974/1.02；表 8-4 0.4541/−0.1816、0.4558/−0.1806、−4.986/−3.987。全流程未发现阻塞 bug（芯片、DC 旋钮点击/拖动、跳线重接、探头、报告与提交均一次通过）。
- 08 跳步不代填回归（fresh `rsi=918`）：从任务栏直接点第 1361 步“提交实验报告”，约 15–20 秒补齐 1360 步后实验台 `power=true`、报告 `report.values` 0 项、captures 0；提交得 **0/100，58 项需要复核**（`rsi9-lab08-skip-submit-empty.png`、`tmp-skip8.log`）。
- 回归（新构建 894.4kb）：01 跳读 1 kHz 0.800047 Vrms（`rsi9-lab01-read1k.png`）；02 表 2-1 集电极 8.08665 V（`rsi9-lab02-collector.png`）；05 表 5-1 B₁ −0.043579 V（`rsi9-lab05-b1.png`）；09 V₁ 基极 B₁ 2.1348 V（`rsi9-lab09-b1.png`）。`npm run build`（894.4kb，与上轮一致无源码改动）、`npm run check:analog`（01 0.800 Vrms；02 8.087 V；05 1.2646/0.0001 Vpp；08 六配置通过；09 733.2 Hz/100k 753.6 Hz）、`npm run check:kits` 均 exit 0。
- 新增 QA：`walk08.mjs`（08 全流程真实操作 walker：doChip、capture 等待、DC 旋钮最多 130 次、任意跳步等待）、`fill08.mjs`（08 报告 60 项真实点击/键入/两幅 SVG 手绘并提交）。`RSI/STATE.md`、`RSI/QUEUE.md`、`RSI/导师使用说明与验收记录.md` 已更新。
- 风险/遗留：08 仍 1361 行全量 DOM（仅视觉折叠）、远跳自动补齐约 15–20 秒，均为可选优化；无新阻塞 bug。5 个实验均已不跳步全程 100/100。main 仍 `03cbbf6` 未动未推。

## 2026-12-24 11:30
- 时间线阶段懒建 DOM（guide-timeline.js）：02/05/08/09 初始只建阶段组头与当前阶段步骤行；组头点击/推进跨组时 ensureGroupRows() 才创建该阶段行并插到下一组头前；手动展开组头自动把组头滚到列表顶部；首次/锁定态/完成态变化全量重绘，普通推进只重绘游标区间。08 首屏 DOM 从 6840 节点降到 40（li 1368→8，步骤按钮 1361→1，scrollHeight 保持 302）；手动展开阶段 6 新增 110 行（总 590 节点）；深跳后 7 组 1361 行、当前高亮与各阶段计数均正确。
- 修复 4 位步骤编号裁切：.guide-step-number 原固定 22px，08 第 1000–1361 步共 112 行数字 scrollWidth 27>22，1361 显示成 136；改为 min-width:22px/width:auto/padding:0 3px/flex:0 0 auto 后全 1361 行 clippedCount=0，1361 徽章 33/33 完整显示（rsi10-lab08-submit-4digit.png）。
- 回归（style v=rsi-taskbar-5、start v=rsi-delivery-23、runtime v=rsi-timeline-20，895.2kb）：01 fresh 不跳步 walk01 100/100、26/26（walk01_r10.log、rsi10-lab01-submitted.png）；02 展开阶段后真实点表 2-1 测集电极 8.08665 V（rsi10-lab02-collector.png）；05 表 5-1 B1 −0.043579 V（rsi10-lab05-b1.png）；09 测 V1 基极 B1 2.1348 V（rsi10-lab09-b1.png）；08 深跳第 1361 步约 22 秒到阶段 6、全程约 25 秒，提交仍 0/100、58 项复核且报告不代填（rsi10-lab08-skip-submit-result.png、rsi10_lab08.log、tmp-reg10.log）。
- npm run build（895.2kb）、npm run check:analog、npm run check:kits 均 exit 0。
- 风险/遗留：08 深跳等待约 20–25 秒（瓶颈为逐根接线/旋钮/读数等待，暂保留等待确保状态稳定）；无新阻塞 bug；5 个实验保持不跳步全程 100/100。main 仍 03cbbf6 未动未推。

## 2026-12-24 13:20
- 用户当面提出 8 项改动并说「开工」，本轮全部落地：① 示波器/函数发生器拾取面修复（devices.js add() 仅平放万用表 flat；scope/gen/psu 竖直拾取面 rotation.x=π/2+rotation.z=stationAngle、热区 pad；main.js pointerdown panelLock、pointermove 仅 dial、pointerup 非 dial 位移取消）→ 实测聚焦示波器 ch1/ch2/run/auto/scale1/timebase/pos1 与发生器 waveform/genOn/frequency 真实点击/拖动生效且相机不动；② 默认视角拉近俯视 homePos (1,-98,57.5)/homeTarget (-2.5,-2,6)；③ 点万用表 focusStation('dmm') 近垂直俯视正对表盘；④ 万用表左移 6.5cm（layout dmm center [35.8,-18.8,.1]，leads.js 停放点同步左移）；⑤ 引导气泡删除圆形头像只留文字并重排，结果核对框也去头像改蓝黑玻璃主题；⑥「帮我做这一步」每步常显可点：guide-assist.js 重写 + 新文件 report-answers.js，task 打开讲义自动关闭、capture 轮询、report 调 completeReport（09 逐格/01 setCell/02/05/08 整表，姓名学号跳过）、submit 评分；⑦ 设置新增视角灵敏度（#lab-settings-dialog，orbit 0.4–2.5、zoom 0.5–2，localStorage analog-lab-view-settings-v1，实测 1.0×=12.03°、2.5×=30.08°、持久化与恢复默认正常）；⑧ original-documents.js 新增 placeFacing/paperAxes/buildEasel 立架，讲义/报告斜放朝用户且完整可读（讲义 box [11,205,173,420]、报告 [52,437,292,756]），点击纸面打开阅读器、focusReport 沿 report.normal 正对。
- 验证（缓存 rsi-view-18，runtime 927.4kb）：帮我做这一步连点驱动 5 实验全部 100/100（01 92 次 26/26；02 78–79 次 100/0 复核；05 63 次 100/0 复核；08 168 次 100/0 复核约 100s；09 150 次 100/0 复核）；09 直达第 220 步提交自动补齐前置后 report.values=0、提交可完成 0/100/38 项复核（不代填/不硬卡保持）；lab02 结果框 header 仅 h2 无 "~"（rsi11-result-clean2.png）；截图 rsi11-home-09.png、rsi11-focus-report.png、rsi11-02-dmm.png、rsi11-02-scope.png、rsi11-settings.png。
- npm run build（927.4kb）、npm run check:analog（01 0.800 Vrms/二极管 0.652V；02 8.087V；05 1.2646/0.0001Vpp；08 六配置通过；09 733.2Hz/100k 753.6Hz）、npm run check:kits 全部 exit 0。
- 风险/遗留：02 首次自动驱动偶发 96/100（表 2-2 第 1 行 Uo/Au），重跑两次 100，偶发原因未复现；总览气泡对讲义右侧约 45px 轻重叠；本轮未重跑 5 实验手动 walker 全流程，下轮优先回归；main 仍 03cbbf6 未动未推。

## 2026-12-24 13:45
- 用户要求回退「实验报告和实验讲义」两项改动到之前版本：`original-documents.js` 从 3a3ce0e 恢复（讲义回 `(-79.1,20.7,6.45)` rotation.x 20°、报告回 `(-65,-16,.48)` rotation.z .05，删除 placeFacing/paperAxes/buildEasel 立架），仅保留非视觉接口 `normal/setCell/readyField/fieldBox` 供「帮我做这一步」使用；`main.js` `focusReport()` 恢复旧公式。其余 7 项（控件拾取、默认视角、万用表正对/左移、纯文字气泡、帮我做这一步、视角灵敏度）保留。
- 验证（rsi-view-19，runtime 925.9kb）：lab02 首屏 `rsi12-docs-reverted-lab02.png` 文档回旧桌面平放；surface (-65,-16,.48)/rotZ .05/normal (0,0,1)；cam (1,-98,57.5)、viewSettings {orbit:1,zoom:1}、按钮常显；lab01 连点 91 次仍 100/100、26/26；npm run build 成功。main 仍 03cbbf6 未动未推。

## 2026-12-24 14:08
- 落地用户当面新要求（自动演示 + 「帮我做这一步」像真人逐步操作）：新增 `apps/lab3d/game/demo-cursor.js` 光标演出层（光标箭头/点击波纹/双目标光圈/SVG 拖线/落点闪光），`style.css` 追加对应样式；`guide.js` 向 `guide-assist.js` 传入 `cursor` 与 `point=anchor`；`main.js` 创建 `demoCursor`、`animate()` 每帧 tick、`pause()` 隐藏、新增 `focusWiring(points)` 接线取景（框住电路箱+线两端），`assist` 增加 `focused/settled/leadPort/wiring` 并移除 `apply` 内强制换镜头；`guide-assist.js` 重写 `performStep`（统一 demo/helper 的镜头、光标、拖线、读数、记录、连续调节动画与等待），修复 `openReport` 未调 `completeReport`、`settled` 当函数调用的两个 bug，`auto`/`stepDemo` 增加错误暂停提示与取消令牌。缓存版本 `rsi-view-24`（`runtime.js` 936kb）。
- 回归验证：`tmp-drive.mjs helper` 5 实验全部 100/100（01 100/100 26/26；02 100/100；05 100/100；08 100/100；09 100/100）；`tmp-monitor.mjs` lab02 演示 85s 记录镜头按 `board→dmm→board→dmm→board→gen→scope→gen→scope` 切换、退出恢复首页；lab01 演示 75s 记录 `board→gen→scope→record→gen→scope→record`；`tmp-quick.mjs` 验证单击只做一步、暂停隐藏光标、继续接演、退出还原工作台。截图 `rsi14-demo-02-t5000/t11000/t15000/stopped.png`、`rsi14-mon-02-01-dmm/09-gen/13-scope.png`、`rsi14-quick-05-paused/resumed.png`、`rsi14-helper-01/02/05/08/09-result.png`。`npm run build`、`npm run check:analog`、`npm run check:kits` 全部 exit 0。main 仍 `03cbbf6` 未动未推。
- 风险/遗留：气泡在函数发生器 Vpp 步骤与光标光圈有轻微重叠（旧气泡避让策略，不阻塞）；演示模式下连续调节按单次点按节奏推进（05 DC 旋钮较多时耗时略长）；无阻塞 bug。
