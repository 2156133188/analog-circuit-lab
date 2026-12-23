# RSI PLAYBOOK — 模电 3D 虚拟实验室交付打磨

## 目标
以一个真实学生的视角，持续在 `apps/lab3d` 的 5 个模电实验（01 / 02 / 05 / 08 / 09）里完成完整实验流程，找到堵塞点、理解成本高或不好操作的点并修复；同时打磨前端界面（右上任务栏、左上实验切换、开机按键教学），直到导师能顺畅完成实验、取得正确读数、填写/提交报告。

## 每轮固定流程
1. 读取 `RSI/STATE.md`、`RSI/QUEUE.md`、`RSI/LOG.md` 末尾。
2. 确认工作目录：`G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab`，当前分支应为 `rsi/lab3d-delivery-20261224`；`main` 保持不动，**禁止 push / 上传云端 main**。
3. 启动/确认静态服务与 QA：`http://127.0.0.1:8765`（`apps/lab3d` 下 `python -m http.server 8765 --bind 127.0.0.1`）；QA daemon 8794（`tools/qa/lab3d/daemon.mjs 8794 tools/qa/lab3d/profile-sky2`），用 `tools/qa/lab3d/ctl.mjs` 发命令（`$env:LAB_PORT='8794'`，命令 JSON 存 `tools/qa/lab3d/tmp-q.json` 后 `node ctl.mjs '@tmp-q.json'`）。
4. 选 QUEUE 中最高优先级一项：实跑实验/复现问题 → 改 `apps/lab3d/game/*` 或 `style.css` → `npm run build` → QA 实测（截图 + 读数 + 步骤跳转/自动演示/帮做一步）→ 跑 `npm run check:analog`、`npm run check:kits`（可用时）。
5. 回归：5 个实验都不能因本轮修改回退；特别确认无硬门禁（不填表也能下一步/提交）、跳步自动补齐实验台状态但不自动填报告、自动演示慢速、气泡/镜头避让 UI。
6. 更新 `RSI/STATE.md`、追加 `RSI/LOG.md`、维护 `RSI/QUEUE.md`；本地提交到 `rsi/lab3d-delivery-20261224`，并 `git tag -f backup-lab3d-rsi-<时间>` 留本地备份。不推 main。

## 用户已确认的约束（不可回退）
- 已删除第二套 Skydive 引导；只保留一套气泡 + 右上任务卡 + 时间线。
- 任意步骤可直达/跳过；不强制填表/不硬卡人；跳过步骤自动补齐实验台状态与读数，报告空格不自动填。
- 一步一步模式：气泡指路用户自己做，卡住点「帮我做这一步」只完成当前一步。
- 自动演示：放慢到真实学生速度，每步看得清。
- 气泡/镜头避让任务卡、目标按钮、仪表屏幕。
- 万用表：横放、探针/导线不得压表盘或与表身重合；旋钮为 32 档细调，点击/拖动逐档，有理程与 OL 显示。
- 前端可改但必须更好用：右上角任务栏更清晰好切换；左上角实验切换做成像样的组件；按键教学去掉绿色并重写。

## 交付标准
- 5 个实验都能从进入软件开始，按引导逐一完成接线/操作/读数/报告提交，无阻塞 bug。
- `npm run build` 成功；关键检查脚本通过；5 实验跳步与实跑抽检通过。
- 本地备份分支/tag 齐全，main 未被改动。