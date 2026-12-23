# STATE — Lab3D RSI

更新时间：2026-12-24 01:50 (Asia/Shanghai)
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

## 待验证 / 未完成
- [ ] 万用表旋钮逐档点击/拖动实测（index 0..31、指针与刻度、LCD 量程/OL、POWER/HOLD/REL）。
- [ ] 5 个实验引导里 `setForGuide('dmmMode', ...)` 的 DIODE/OHM/V 映射与读数回归。
- [ ] 5 个实验完整实跑（真实学生路径），找堵塞点。
- [ ] 前端改造：右上任务栏、左上实验切换、按键教学（去绿色重写）。
- [ ] `npm run check:analog` / `npm run check:kits` 回归。

## 环境
- 静态服务：http://127.0.0.1:8765 （apps/lab3d）
- QA daemon：8794，profile-sky2（`tools/qa/lab3d/daemon.mjs`）
- QA 命令：`tools/qa/lab3d/ctl.mjs`，临时 JSON 放 `tools/qa/lab3d/tmp-q.json`
- 截图输出：`tools/qa/lab3d/shots/`