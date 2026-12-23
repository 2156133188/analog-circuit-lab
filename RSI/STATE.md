# STATE — Lab3D RSI

更新时间：2026-12-24 04:40 (Asia/Shanghai)
工作分支：`rsi/lab3d-delivery-20261224`
起点备份 commit：`05a4a3a` / tag `backup-lab3d-rsi-20261224-0145`
main：仍为 `03cbbf6`（未推送、未改动）

## 已完成（继承前序验收）
- Skydive 已彻底删除回档，保留旧气泡 + 右上任务卡 + 时间线。
- 步骤可直达/跳过、无硬门禁、跳步补齐实验台状态但不填报告、气泡避让已做。
- 自动演示慢速化、帮做一步只完成当前一步。
- 万用表：横放；插孔锚点抬高；32 档 DMM 拨盘（`DMM_DIAL` in `devices.js`），点击 +1 档、拖动每 12px 一档，DCV 20V 默认档，支持 OHM/DIODE/ACV/A 等量程与 OL；`setForGuide` 映射 V/mV/OHM/DIODE。
- 万用表探针已移到表身左右两侧台面（`leads.js` parking: dmmRed [51.4,-29], dmmBlack [31.6,-29]），表笔线从插孔直出前缘，不再横跨表盘；已截图确认 `dmm-dial-new5.png`。
- `npm run build` 成功（runtime.js ~890.6kb）。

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

## 待验证 / 未完成
- [x] 万用表旋钮逐档点击/拖动实测（0..31 逐档、边界钳制、拖动每 12px 一档、指针角度表、LCD 量程/OL/ACV/DIODE）。（本轮完成）
- [x] 万用表引导 `setForGuide('dmmMode', 'V'/'OHM'/'DIODE')` 与实验 02/05/08 读数回归。（本轮完成，实验 09 待补）
- [ ] 5 个实验完整实跑（真实学生路径：逐根接线 → 上电 → 调仪器 → 读数 → 填表 → 提交）；当前仅完成跳步到 DMM 测量点。
- [ ] 实验 08 时间线共 1361 行（步骤过细、DOM 大），需评估分组/折叠或合并重复接线步骤，避免任务栏沉重。
- [x] 右上角任务栏重设计（已完成）。
- [ ] `npm run check:analog` / `npm run check:kits` 回归（已通过）。

## 环境
- 静态服务：http://127.0.0.1:8765 （apps/lab3d）
- QA daemon：8794，profile-sky2（`tools/qa/lab3d/daemon.mjs`）
- QA 命令：`tools/qa/lab3d/ctl.mjs`，临时 JSON 放 `tools/qa/lab3d/tmp-q.json`
- 截图输出：`tools/qa/lab3d/shots/`