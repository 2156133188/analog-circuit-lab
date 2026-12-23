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
