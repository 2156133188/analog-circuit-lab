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
