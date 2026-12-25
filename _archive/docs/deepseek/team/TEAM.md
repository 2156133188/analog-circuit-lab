# 3A 模电实验室 · 并行团队作战章程（v1）

> 2026-12-21 · MainAgent 制定，所有子代理先读本文件再开工。

## 1. 唯一目标

把《模拟电子技术实验室》做成一个**真实、完整、可亲手操作、能教会学生标准做法**的 3A 级第一人称模拟游戏：

- 场景：广东药科大学真实实验室（以 `lab-blender/` 按用户实拍照片建的场景为底本，继续精修细化、桌面反光略降）。
- 内容：五个模拟电路实验全部打通——01 常用电子仪器、02 单级共射放大、05 差分放大、08 运放线性应用、09 RC 正弦波振荡。
- 标准：真实实验优先，软件里的操作流程 = 标准操作；引导模式、自由模式、自动演示、记录、报告、复核都要打磨到能让学生在课前真正学会。
- 画质与交互优先：追求最佳画面与最佳操作手感；**当前不以面数、包体、低端机帧率作为限制条件**。画质分档与性能优化留到后期，架构上留好接口即可。
- 范围：先全力攻克模电五实验；数电留待以后。

## 2. 仓库与硬规则

- 仓库：`G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab`
- 分支：`deepseek/lab-rewrite`（已从 `main@9936f92` 建好）。**禁止切分支、禁止提交/推送 main、禁止 `git reset/clean/checkout` 大范围操作。**
- 提交由 MainAgent 统一处理；子代理**不执行 `git add/commit/push`**，避免 index 锁冲突。
- 旧 Codex 目录 `apps/lab3d/`、`apps/lab2d/`、`model-source/`、`docs/` 原文件保持只读，不改不删；需要内容时复制/引用到新目录。
- 真实实验室场景继续打磨 `C:\Users\刘林达\Doubao\chats\2026-12-21\new-chat-2\lab-blender\`（现有 `build_scene.py`、贴图、渲染图）。
- 新应用统一放在 `apps/lab-next/`；新美术源/导出统一放 `art/`；新文档放 `docs/deepseek/`。
- 每个子代理只动自己 lane 的目录；跨 lane 修改需求写进自己的进度文件并在最终回复里说明，由 MainAgent 协调。
- 不编造验证结果；跑不通/缺资源写清楚。每完成一个里程碑，更新 `docs/deepseek/team/<lane>.md`（做了什么、怎么验证、下一步、阻塞）。

## 3. 团队编制（7 个并行 lane，不嵌套再开子代理）

| Lane | 角色/标题 | 目录主权 | 首要交付 |
|---|---|---|---|
| 1 | 流程标准总控 (`sop`) | `docs/deepseek/sop/**` | 五实验标准操作手册（SOP）+ Codex 流程审计 + 引导/自由/自动演示验收矩阵 |
| 2 | 仿真内核 (`sim`) | `apps/lab-next/src/sim/**`、`tests/sim/**` | TS 版电路求解器 + Worker 协议 + 五实验黄金测试（对齐 check:analog） |
| 3 | 应用骨架与 3D 交互 (`app`) | `apps/lab-next/package.json`、配置、`index.html`、`src/main.ts`、`src/core/**`、`src/scene/**`、`src/interaction/**`、`src/state/**`、`src/types.ts`、`src/shell/**` | Vite+TS+Three 新应用可运行；入座/聚焦镜头、拾取、导线、仪器控件、状态存储、静帧/画质检查 |
| 4 | 课程资料与报告 UI (`ui`) | `apps/lab-next/src/course/**`、`src/ui/**`、`public/assets/docs/**`、`tests/ui/**` | 五课 CourseSpec 数据化；讲义/手册/原始报告阅读器、记录与提交、引导时间线组件、封面选课 UI |
| 5 | 真实实验室场景 (`scene`) | `lab-blender/**`、`art/lab/**`、`apps/lab-next/public/assets/lab/**` | 现有真实实验室场景精修版（反光降低、细节增强）+ GLB/贴图/锚点清单 + 多机位成片 |
| 6 | 器材资产接入 (`props`) | `art/props/**`、`apps/lab-next/public/assets/props/**` | 模电箱 V2/五套件/仪器/探头等全量整理、材质细节增强、节点与端口清单、可用 GLB 包 |
| 7 | 独立验收 / RSI (`qa`) | `docs/deepseek/qa/**`、`docs/deepseek/RSI/**`、`tools/**`、`scripts/**`、`apps/lab-next/tests/e2e/**` | 学生视角全流程验收、问题单（含复现）、RSI 循环（STATE/QUEUE/LOG/PLAYBOOK）、E2E/性能基线脚本 |

> 并发数固定为 7（满足 5–10 要求）。各 lane 直接自己动手，不再派生下级代理。

## 4. 跨 lane 接口约定（Lane 3 负责在 `docs/deepseek/team/CONTRACT.md` 落盘并维护）

- `src/types.ts`：`CourseId = '01'|'02'|'05'|'08'|'09'`；`BenchState`、`Reading`、`CourseSpec`、`GuideStep`、`ReportModel`、`SaveData` 等共享类型。
- `src/sim/index.ts`：`createSimClient()`（Web Worker 封装）与 `solveCourse(input): Reading` 同步纯函数；输入含 `courseId`、`state`、`caseSettings`、`patches`、`leads`、`kit`；输出含 `dmm`、`meter`、`powered`、`negativePowered`、`fault`、`oscillating`、`scope`。Worker 消息用 `generation` 防旧结果回写。
- `src/course/index.ts`：`getCourse(id): CourseSpec`，含 `meta/tasks/report/guide/autoDemo`；`scoreSubmission(courseId, progress): ScoreResult`。
- 资产清单位于 `apps/lab-next/public/assets/manifest.json`（由 Lane 5/6 的清单汇总，Lane 3 读取）；路径固定：
  - 场景：`public/assets/lab/`（`lab.glb` + `textures/` + `anchors.json`）
  - 器材：`public/assets/props/`（`trainer.glb`、`instruments/*.glb`、`kits/*.glb`、`props.json`）
  - 文档：`public/assets/docs/{01,02,05,08,09}/...`
- 为降低并行等待：Lane 2/4/5/6 先做自己可独立验证的核心；接口字段变更必须写进 `CONTRACT.md` 并在各自进度文件记录。

## 5. 当前波次（Wave 1）目标：先把“能真实做实验”的主干立起来

1. Lane 3：搭好 `apps/lab-next` 脚手架并立即落盘 `CONTRACT.md`；实现新应用壳（封面/选课/进入实验/入座视角）和基础 3D 场景加载（可先用旧资源占位），确保 `npm run dev` 可打开；随后接入交互骨架。
2. Lane 2：全量迁移并重写五实验电路网络与求解器为 TS，黄金用例全部对齐；导出 worker API。
3. Lane 4：抽取五课文档/SVG/字段映射，建立 CourseSpec；做出文档阅读器与报告填写第一版。
4. Lane 1：产出五实验 SOP 与 Codex 流程审计，逐项列出需要修的交互/内容问题（尤其实验 01/02/05/08/09 的标准接法与仪器设置）。
5. Lane 5：在现有 `lab-blender` 基础上落地第一版精修：桌面反光降低、实验台区域按模电箱 V2 摆放调整、细节补强；先导出可用的 `lab.glb` + 锚点 + 4 机位渲染。
6. Lane 6：盘点并整理模电箱 V2、五套件、GDS-1102A-U、AFG-2005、电源、万用表、交流毫伏表、探头导线；输出第一版可用 `props` 包与节点/端口清单，确保端口 ID 与 `geometry.json`/`panel.json`/`kits/*.json` 对齐。
7. Lane 7：建立 RSI 文档与问题单；用学生视角审计旧版引导/自由/自动演示流程并列出首批问题；搭 E2E/截图/性能基线脚本；随时复验新产出。

## 6. 验收口径（所有 lane 对齐）

- 功能：五实验引导 + 自由都能完整做完；操作 = 真实标准操作；错接/量程错/未共地/未供电/装反芯片等能出现真实后果并可恢复；报告/记录/复核能走通。
- 教学：每个步骤“为什么这样做、看什么现象、读数怎么判断”清晰；自动演示是正确示范，不是跳过流程。
- 画面：近景可读仪器面板与模电箱丝印；真实实验室氛围；桌面反光克制；镜头运动顺滑。
- 工程：`apps/lab-next` 可 `npm run build`；仿真黄金测试、关键 E2E 通过；旧目录零改动；每阶段有截图/日志。

## 7. 进度文件

各 lane 在 `docs/deepseek/team/` 下维护：`sop.md`、`sim.md`、`app.md`、`ui.md`、`scene.md`、`props.md`、`qa.md`。  
MainAgent 定期读取这些文件与 `docs/deepseek/qa/ISSUES.md` 进行调度和验收。