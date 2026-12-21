# 资源策略（RESOURCE_POLICY.md）

> 2026-12-22 · Chief 制定，用户明确指令，全队强制执行。恢复重启依据本文件，而不是 12-21 的暂停通知（暂停已解除，轻量重启）。

## 1. 总原则：本地轻量 + 云端重验证

| 位置 | 允许 | 严禁 |
|---|---|---|
| **本地 Windows（当前机器）** | 读写文档/源码/契约/SOP；代码编辑；方案与静态审计 | **Blender / Cycles / 渲染 / 大图导出**；**Playwright / Edge / Chrome 无头或有头自动化 / E2E / 截图**；**全量构建、dev server、preview server**；`npm/tsc/vite` 仅可在 MainAgent 明确批准后串行跑一次；长时间占资源的后台任务 |
| **云主机（2 核 4G Linux，Node 22、Python 3.12、Playwright 1.66、chromium；无 Blender、无独显）** | 由 **MainAgent 统一打包验证**：单元测试、构建、轻量 E2E / 走查；单并发 | Blender / Cycles / 重 WebGL 渲染 |

- 任何验证结果必须来自真实运行；本地不跑的命令一律在 `docs/deepseek/team/<lane>.md` 写明「待云端验证」，不写「已通过」。
- 不允许并行跑 npm 命令；同一时刻只允许 1 个 lane 写共享配置 / 契约（当前 `CONTRACT.md` 仅 Lane 3 可写，其余 lane 写自己目录）。

## 2. Lane 级状态（2026-12-22 轻量重启）

| Lane | 状态 | 本轮允许范围 |
|---|---|---|
| Chief | 激活 | 调度、契约/看板维护、集成评审；不在本机跑构建/浏览器 |
| 1 `sop` | ✅ 激活（轻量） | `docs/deepseek/sop/**`、`team/sop.md`：02 静态工作点口径订正、SOP/矩阵/AUDIT 文档修订 |
| 2 `sim` | ✅ 激活（轻量） | `apps/lab-next/src/sim/**`、`tests/sim/**`、`team/sim.md`：Worker/类型/02 偏置模型代码修正（静态验证，云端跑测试） |
| 3 `app` | ✅ 激活（轻量） | `apps/lab-next` 应用代码、配置、`CONTRACT.md`、`team/app.md`：联调阻塞修复（见 TEAM_STATE §3 任务 D1–D8） |
| 4 `ui` | ✅ 激活（轻量） | `apps/lab-next/src/course/**`、`src/ui/**`、`tests/ui/**`、`team/ui.md`：02 口径同步、chip-hint 状态机、报告草稿键映射 |
| 5 `scene` | ✅ **恢复（受控 Blender，以 §6 v2 为准）** | 按 §6.4 纪律：先 `-Preflight`、`-t 4`、同一时刻仅 1 个 Blender、先 720p 预览再单机位 1080p 成片、完成即退出；继续 Wave 2 剩余 bench/scope 近景与旧数电残留渲染图 |
| 6 `props` | ◐ 文档完成；Blender 导出需排队 | 纯文档/清单已交付；Blender 资产导出必须排在 Lane 5 不占 Blender 的时段串行执行（以 §6 v2 为准），不得同时开第二个 Blender；等 Chief 通知再启动 |
| 7 `qa` | ◐ 仅文档/测试包 | `docs/deepseek/qa/**`、`docs/deepseek/RSI/**`、`tools/**`、`apps/lab-next/tests/e2e/**`：写云端验证包 `CLOUD_VERIFY.md` 与测试脚本；**不在本机跑浏览器/构建** |

## 3. 云端验证交接流程

1. Lane（1–4、7）完成代码/文档修改 → 在 `docs/deepseek/team/<lane>.md` 写「待云端验证清单」（命令、期望、风险点）。
2. Lane 7 汇总成 `docs/deepseek/qa/CLOUD_VERIFY.md`：需要打包的文件清单、打包命令、`npm ci / build / test / e2e` 命令、输出与截图回传清单、失败判定标准。
3. **MainAgent** 在云主机执行打包验证，回传日志/截图到 `docs/deepseek/qa/cloud-runs/<日期>/`。
4. Chief 按结果派回对应 lane 修；修完再交 MainAgent 复验。QA 独立复验结论只认云端真实日志。

## 4. 解禁条件

- Blender / Lane 5 / 任何渲染：**必须用户单独明确放行**，且优先安排到云端或独立机器，不在用户本机跑。
- 本地 `npm/tsc/vite`：必须 MainAgent 明确批准，串行一次。
- 本策略与旧通知冲突时，以本文件 + 最新用户指令为准。

## 5. 依据

- 2026-12-21 用户：电脑重启，立刻暂停所有高负载任务，禁止再使用 Blender（占大量内存）。
- 2026-12-22 用户：决定重启团队，前提是彻底改掉全量高负载并行；本地只做轻量工作，重验证放云端由 MainAgent 统一打包执行；Blender 继续全面禁用；先只激活 Lane 1、2、3、4 做轻量代码/文档，Lane 7 只写测试包与云端验证说明，Lane 5/6 的 Blender 部分继续挂起。

## 6. v2 更新（2026-12-22 00:15）：本地显卡解禁，受控重启 Blender

> 依据用户最新指令：用户已停掉其他本地大任务，整机资源交给本项目；本地 RTX 2080 SUPER 8GB 是核心建模/渲染算力，Blender 重新允许使用；云主机继续承担轻量任务；必须实时监控资源占用，绝不能再把电脑卡死。

### 6.1 本地资源硬约束（16GB 内存 / i5-12400F 12 线程 / RTX 2080S 8GB）

| 资源 | 启动门槛 | 运行告警 | 强制熔断（看门狗执行） |
|---|---|---|---|
| 可用内存 | 开重任务前 **≥ 4.0 GB**（`-Preflight`） | 可用 **< 2.5 GB** 记 WARN | 可用 **< 1.2 GB** 或 Blender 工作集 **> 7.0 GB** → 立即结束 blender.exe |
| CPU | 平时允许轻量代理；重任务单开 | 平均负载持续 > 85% 则停下一条重任务 | Blender 必须带 `-t 4`（最多 4 线程，保留交互余量） |
| GPU | RTX 2080S 8GB；CUDA 渲染，OptiX 仍禁用 | 显存 > 6.5GB 或温度 > 80°C 告警 | 降采样/停任务人工确认 |
| 并发 | **同一时刻只允许 1 个 Blender 进程**（Lane 5 优先） | — | 不得同时跑 Playwright/Edge 自动化、大图导出、全量构建 |

### 6.2 资源看门狗（已上线）

- 脚本：`tools/resource-guard.ps1`
  - 启动前检查：`pwsh -NoProfile -ExecutionPolicy Bypass -File tools/resource-guard.ps1 -Preflight`（可用内存 ≥ 4GB 且当前无 blender.exe 才返回 0）
  - 后台监控（当前已启动，隐藏窗口，每 10 秒写一行）：`pwsh -File tools/resource-guard.ps1 -Watch -KillOnBreach -IntervalSec 10`
  - 日志：`docs/deepseek/team/resource-log.csv`（时间、可用内存GB、CPU%、Blender 进程数/内存MB、GPU 显存/利用率/温度、动作）
- 重任务开工前必须 Preflight 通过；跑 Blender 时 Lane 5 自行在看门狗日志确认无 `WARN/STOPPED`。

### 6.3 分工

| 位置 | 负责 |
|---|---|
| **本地 Windows + 2080S** | Lane 5 场景建模与 Cycles 渲染（受控单进程、`-t 4`、优先 CUDA、一次一机位/一任务）；Lane 6 的 Blender 资产导出须等 Lane 5 不占 Blender 时串行执行；用户本地最终查看与少量串行构建 |
| **云主机（2核4G，无 Blender/GPU）** | 仍由 MainAgent 统一承担轻量验证：单元测试、类型/构建检查、轻量 E2E（单并发） |
| **所有本地 lane** | 只做文档/源码编辑与静态检查；严禁自行开 Playwright/无头浏览器；严禁同时多条 lane 跑 Blender/npm |

### 6.4 Blender 运行纪律（Lane 5 / Lane 6）

1. 每次启动 Blender 前先跑 `resource-guard.ps1 -Preflight`，失败就排队等待。
2. 命令统一加 `-t 4`，使用 `--factory-startup` 或原工程固定配置；Cycles 必须显式指定 CUDA（OptiX 会失败）；一次只渲染一个机位/一个任务，出图后进程退出再做下一个。
3. 先出 1280×720 预览确认效果，再渲 1920×1080 成片；主视角 2560×1440 单独最后跑；禁止在一次 Blender 进程里连续重渲多机位。
4. 禁止复杂合并尝试（如上一轮把 Blender 弄崩的逐实例 join）与 Blender 渲染同时进行；改合并脚本先只做 dry-run 并记录内存。
5. 场景/资产任务完成或失败后立刻退出 Blender 并写进度；看门狗日志中出现 `STOPPED-blender-guard` 时停止重试，先向 Chief/MainAgent 报告。