# 团队状态看板（TEAM_STATE.md）

> 维护者：Chief（总组织者 `o_000oiwQChBT`）· 最后更新：2026-12-22（最终验收 · **STATUS: DONE**）
> 仓库：`G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab` · 分支：`deepseek/lab-rewrite`（工作树，未提交）
> **运行模式：轻量本地 + 云端验证**（见 `docs/deepseek/team/RESOURCE_POLICY.md`，强制）。
> **STATUS: DONE** — 全部完成标准已满足，最终验收报告见 [`FINAL_ACCEPTANCE.md`](FINAL_ACCEPTANCE.md)，云端证据见 `../qa/cloud-runs/2026-12-22/`；持续任务已停止。

## 0. 当前运行模式（2026-12-22 轻量重启 · v2：本地显卡解禁，受控重启 Blender）

> **以 `docs/deepseek/team/RESOURCE_POLICY.md` §6 v2 为准**（MainAgent 2026-12-22 00:15 落盘）。摘要：
> - 用户已停掉其他本地大任务，整机 16G + RTX 2080S 8GB 专供本项目；**本地显卡解禁，Blender 受控重启**；云端继续承担轻量验证（单测/构建/E2E，MainAgent 统一单并发）。
> - **资源看门狗已上线**：`tools/resource-guard.ps1 -Watch -KillOnBreach -IntervalSec 10` 每 10 秒写 `docs/deepseek/team/resource-log.csv`；当前基线（00:14 日志）：**可用内存 ≈8.5 GB、CPU 11–48%、Blender 0 个、GPU 显存 ≈567 MB / 8 GB、温度 41°C、preflight PASS**。
> - **Blender 纪律（Lane 5/6）**：启动前必须先 `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/resource-guard.ps1 -Preflight`（可用内存 ≥4GB 且无 blender.exe 才放行）；统一 `-t 4`；**同一时刻只允许 1 个 Blender 进程**（Lane 5 优先，Lane 6 串行排队）；先 1280×720 预览再一次一个 1920×1080 机位（主视角 2560×1440 单独最后跑），禁止一次进程连渲多机位；禁止逐实例 join 合并与渲染同跑；内存 <1.2GB 或 Blender 工作集 >7GB 看门狗强制结束 blender.exe；日志出现 `STOPPED-blender-guard` 停止重试并立即报告。
> - **其他 lane**：本地只做轻量编辑/文档；**严禁** 本地 Playwright/Edge 自动化、全量构建、并行 npm；Lane 1/2/3/4 继续 Wave 3 修复（chipFlow、02 口径、worker 容错等），Lane 7 只写云端验证包与测试代码。

### 0.1 Lane 激活状态

| Lane | 状态 | 本轮允许 |
|---|---|---|
| Chief | ✅ 激活 | 调度、契约/看板维护、集成评审；不在本机跑构建/浏览器 |
| 1 `sop` | ✅ 完成（Wave 4 / T4-7） | 五课 SOP 全量复核：01 二极管黄金 0.652V+VT1 局限；02 |Av|≈20.45/Ri≈7.48k/Ro≈2.37k；05 静态六点+分档 CMRR（35.8/81.2dB）；08 积分/微分/调零、K1/K2 临时口径；09 闭环幅值/B3 频点定稿（报告 800–1300 八点）；ACCEPTANCE-matrix §1.1 判据对齐表；发现 02.ts 失真方向写反→Lane 4 已修 |
| 2 `sim` | ✅ 完成（Wave 4 / T4-1、T4-1c、T4-4；本地验证过） | 14 个 sim tsc 错全清（kernel `n:1`、Q/OA `a/b` 可选、`physical(x) ?? null`、solve `ChipPhase`/`ArrayLike<number>`）；`nodeVoltages` 增电极键 02 `B/C/E`、05/09 `B1/C1/E1`+`B2/C2/E2` 并修提前返回丢键；`KIT_PORTS['08']` 补 24 别名；`KIT_COMPONENTS`+`KIT_BOARD_PARTS` 定稿。本地实跑：**tsc 0 错、sim 49/49 pass、validate missing=0/08 extra-in-sim=0** |
| 3 `app` | ✅ 完成（Wave 4 / T4-2、T4-2b） | 修 `TS2694 THREE.GLTF`→`import type { GLTF }`；`ready` 改为 lab.glb settled+allSettled+assembleChips+首帧后置真；`window.__lab` v0.5.1 暴露 `app/chips/hudReadings/simOutput/chip{…,hasController}`；`SceneApp.setRotationDeg` 公有转发+ChipController QA 钩子；`index.html` 内联 favicon 消 404；CONTRACT v0.5.1 |
| 4 `ui` | ✅ 完成（Wave 4 / T4-5、T4-5b；本地验证过） | 01 器件表 8 格改 `cell:` 直映（32/32 唯一、字段 1–35 不重复），`fieldRefMap` 双键解析；02.ts 失真方向 4 字段订正（饱和→底部/负半周削平、截止→顶部/正半周削平）。本地实跑 **`node tests/ui/run-tests.mjs` 42/42 pass** |
| 5 `scene` | ✅ **Wave 4（T4-6）完成，Blender 已释放** | 自定义 bmesh 合并（禁 join）：objects 10,014→8,010（−20%）、mesh_objects 9,185→7,181（−21.8%）、evaluated_triangles 1,588,918→1,333,278（−16.1%）、GLB 30,135,844→32,916,628（**+9.2% 反升，如实记录**）；锚点复核偏差 ≤0.001m；`render_teaching_wall/overview/window_side` 720p 预览→1080p 重渲；峰值 Blender 3.21GB、GPU 1.70GB、0 WARN/0 STOPPED；`public/assets/lab` 与 `art/lab` 已同步 |
| 6 `props` | ✅ T4-4/T4-8 备料完成，Blender 排队中 | 新增 `sync-kit-components.mjs`（源自 sim kit-data）+`kits[*].components`（01×2/02×11/05×15/08×1+boardParts 12/09×17）+validate 校验；**props 侧校验 missing=0/extra=0**；D/E 脚本/psu 核对/boards 去留评估已备好；D 范围定为 lab-next 在用 14 件；等 Lane 5 释放后 D→E 串行 |
| 7 `qa` | ✅ 完成（Wave 4 / T4-3、T4-3b） | `run-e2e.mjs` repoRoot 改四级 + 真实点击/状态断言 12 步重排（严格按钮匹配、`app.setRotationDeg` 缺失即 fail、rotationDeg 轮询）＋02 UCE B/C/E 真值判定；`CLOUD_VERIFY.md` 校正 15 tsc 错 + Playwright-core/系统 chromium 准备；ISSUES 32 条（L7-019…032 状态与证据更新） |

## 1. 团队清单（子代理 agent_id）

| Lane | 角色 | agent_id | 写权限 | 进度文件 |
|---|---|---|---|---|
| Chief | 总组织者/总工程师 | `o_000oiwQChBT` | `docs/deepseek/team/TEAM_STATE.md`、`RESOURCE_POLICY.md`；CONTRACT 共管（仅 Lane 3 写） | 本文件 |
| 1 | 流程标准总控 `sop` | `s_000oiw2GBhX` | `docs/deepseek/sop/**`、`docs/deepseek/team/sop.md` | `sop.md` |
| 2 | 仿真内核 `sim` | `s_000oiw2Gz87` | `apps/lab-next/src/sim/**`、`apps/lab-next/tests/sim/**`、`docs/deepseek/team/sim.md` | `sim.md` |
| 3 | 应用骨架与 3D 交互 `app` | `s_000oiw2GDY7` | `apps/lab-next/package.json`、配置、`index.html`、`src/main.ts`、`src/types.ts`、`src/core/**`、`src/scene/**`、`src/interaction/**`、`src/state/**`、`src/shell/**`、`public/assets/manifest.json`、`CONTRACT.md`、`app.md` | `app.md` |
| 4 | 课程资料与报告 UI `ui` | `s_000oiw2G26j` | `apps/lab-next/src/course/**`、`src/ui/**`、`public/assets/docs/**`、`tests/ui/**`、`docs/deepseek/team/ui.md` | `ui.md` |
| 5 | 真实实验室场景 `scene` | `s_000oiw2Gq5F` | （暂停）`lab-blender/**`、`art/lab/**`、`public/assets/lab/**` | `scene.md` |
| 6 | 器材资产接入 `props` | `s_000oiw2Gfoc` | （仅文档/清单）`art/props/**`、`public/assets/props/**` 文档、`props.md` | `props.md` |
| 7 | 独立验收 / RSI `qa` | `s_000oiw2GUnJ` | `docs/deepseek/qa/**`、`docs/deepseek/RSI/**`、`tools/**`、`scripts/**`、`apps/lab-next/tests/e2e/**`、`qa.md` | `qa.md` |

## 2. 硬规则（全员适用）

- 只写自己 lane 目录；旧目录 `apps/lab3d/`、`apps/lab2d/`、`model-source/`、`docs/` 原文件只读，不改不删不移动；不碰 `main`。
- 不执行 `git add/commit/push`、不切分支、不 `git reset/clean/checkout`；不派生子代理。
- **不编造验证结果**：本地只做静态核对；运行结果以云端真实日志为准，未跑的写「待云端验证」。
- 每完成一个小里程碑更新 `docs/deepseek/team/<lane>.md`（做了什么、改了哪些文件、怎么验证/待云端验证清单、阻塞、跨 lane 需求）；Chief 更新本文件。
- 产品定位不变：真实大学实验课**课前云端预习模拟**，非游戏化通关；画质/交互不因性能砍功能；芯片取放/查看/夹持/入座硬需求见 `CONTRACT.md` §6.5。

## 3. Wave 3 任务（2026-12-22 轻量重启，按优先级）

### 3.1 已知阻塞与根因（来自 QA `ISSUES.md` L7-019…L7-026 与 Lane 3 报告）

| 编号 | 问题 | 根因定位 | 归属 |
|---|---|---|---|
| D1 | L7-019 构建阻断：`TS2564`（`SceneApp.ts:43` `props` 未初始化）+ `TS2345`（`SceneApp.ts:233` `chips` 缺 `state`/`rotationDeg`，`types.ts:187-194` vs `sim/types.ts:65-77` vs `simClient.ts:93-112` 三处漂移） | 类型未收口 | Lane 3 + Lane 2 |
| D2 | L7-020 Worker 在 dev 下以经典脚本加载报 `SyntaxError: Cannot use import statement outside a module`；求解挂起且不回退同步（`src/sim/client.ts:30-62` 未带 `{type:'module'}`、无失败回退） | sim client + app 接入 | Lane 2 + Lane 3 |
| D3 | L7-021 `trainer.glb` 为 meshopt 压缩但未 `setMeshoptDecoder`，加载失败回退占位板；`afg.glb` 间歇 `Failed to fetch` | app 加载器缺解码器/容错 | Lane 3（Lane 6 文档注明压缩格式） |
| D4 | L7-022 芯片控制器未装配：`app.chips` 9s 后 undefined；`loadProps()` 串行 `await mountTrainer()`（失败提前 return）→ 串行 5 个仪器 → `assembleChips()` 永不到达（`SceneApp.ts:165-181,255-296`） | 装载编排不独立 | Lane 3 |
| D5 | L7-023 chip-hint 只读持久态 `getChipState(UQ)`，`inspect/clamp/aligning` 内存阶段不同步；缺夹持/入座/压紧按钮（`ui/chip-hint.ts:22-45,97-106`、`shell/uiController.ts:294-319`） | 状态未走总线/入口缺失 | Lane 4 + Lane 3 |
| D6 | L7-017/L7-026 无 ready 事件/课程直达句柄（`?lab=08` 固定延时不可靠）；29.9MB lab.glb 加载慢、偶发 `Failed to fetch` | 需要 ready 标志 + 重试 | Lane 3（Lane 5 体积优化待放行） |
| D7 | 实验 02 静态工作点口径冲突 | **根因已查明**：旧引导 `analog-course-guide.js:28` 写「万用表接 C—E 时应约为 6 V」，即 **UCE = Vc − Ve ≈ 6 V**（5.5–6.5V），不是 Vc 对地 6V；SOP 误写为「Vc=6.0±0.5V」；sim 默认 bias=0.5 实测 Vc=8.096/Vb=2.464/Ve=1.803 → **Vce=6.293 V 符合 ≈6V 标准**，bias≈0.24 时 Vce=3.16V 属低管压降（饱和方向，摆幅小） | Lane 1 + Lane 2 + Lane 4 统一订正（见 §3.2） |
| D8 | Lane 3 待办：CONTRACT v0.4 合并（去重 §6.5/别名/故障码/单位约定）、`leads/*.glb` 接入替换 TubeGeometry、02/05/09 芯座位号对齐 `props.json seats`、报告草稿键与评分 cell.key 映射、sim 改静态 import 让 Vite 分包 worker | 联调收尾 | Lane 3（键映射与 Lane 4 对齐） |
| D9 | L7-024 `render_fp_main.png` 黑板仍是数电内容（旧渲染图残留；新工程/新机位成片已是模电「单级共射放大电路」） | 旧图未重渲 | Lane 5（暂停中，待 Blender 放行后重渲/替换；暂归档旧图） |

### 3.2 实验 02 静态工作点统一口径（Chief 订正 12-21 的错误仲裁）

- **标准操作目标**：调 RP₁ 使 **UCE = V_C − V_E ≈ 6.0 V（合格区间 5.5–6.5 V）**；对应实测对地电压参考 **Vc ≈ 8.0–8.3 V、Vb ≈ 2.4–2.5 V、Ve ≈ 1.8–1.9 V、VBE ≈ 0.6–0.7 V**。
- 默认台面 bias=0.5：Vc=8.096 V、Vb≈2.464 V、Ve≈1.803 V、VCE≈6.293 V → **落在标准区间内**（不是「未调好」，12-21 仲裁作废）。
- 调 RP₁ 偏低（bias≈0.24）：Vc≈5.956 V、Ve≈2.792 V → VCE≈3.16 V，管压降过小、易饱和/削顶；调 RP₁ 过高 → VCE 增大、易截止削顶。学生需观察 B/C/E 对地电压自行判断 VCE=Vc−Ve 是否在 6.0±0.5 V。
- 记录表 2-1 仍记 B/C/E 对地电压；合格判定由 **VCE = q_C − q_E ∈ [5.5, 6.5] V** 且 `q_B − q_E ∈ [0.55, 0.75] V`；不要用 Vc 对地直接对标 6V。

### 3.3 各 lane 本轮任务

- **Lane 1 `sop`**：订正 `02-单级共射放大.md` 与 `ACCEPTANCE-matrix.md` 的 02 静态工作点目标/区间/观察要点（UCE 口径），在 `AUDIT-codex-flows.md` 记录「12-21 误读 C—E 为 Vc 对地」的修正说明；核对 08 SOP 芯片阶段命名统一为 Lane 3 规范（`tray|inspect|clamped|aligning|seated|misaligned|reversed|loose`）。纯文档。
- **Lane 2 `sim`**：① 02 偏置：从网络模型给出 bias 扫描（0.2/0.24/0.3/0.4/0.5/0.6/0.7/0.8）的 Vb/Vc/Ve/VCE 与状态（正常/饱和/截止）静态推导表（读代码推导，不跑重命令；必要时只允许单文件轻量 node 计算并在 sim.md 记命令与输出），确认默认 bias=0.5 对应 VCE≈6.29V 为标准；在 `tests/sim` 增加 02 UCE 断言（待云端跑）。② L7-020：`client.ts` Worker 加 `{type:'module'}`、`onerror`/超时回退同步 `solveCourse`。③ L7-019：`sim/types.ts` 的 ChipInstance 类型与 app `types.ts` 对齐（`state/rotationDeg` 兼容），提供 `adaptInput` 归一（`inspecting≡inspect`、`inserting≡aligning`）。④ 更新 sim.md「待云端验证清单」。
- **Lane 3 `app`**：修 D1–D6、D8（见 §3.1 表）。具体：`SceneApp.ts` 修 `props!` 初始化与 chips 类型；`loadProps` 改为各资源 `Promise.allSettled` + 单项超时/重试，任何一项失败/超时都不阻塞 `assembleChips()`；注册 `MeshoptDecoder`（`three/examples/jsm/libs/meshopt_decoder.module.js`）并在加载失败时保留占位+console 提示；`mountInstruments` 并行/独立超时；暴露 `window.__lab.ready`（含 `app.chips` 可用标志）与 `lab:ready` 事件，`?lab=08` 直达后 ready 可被 QA 零延时等待；`uiController.ts` 为 chip-hint 增加夹持/对准/入座/压紧/拔出/换片/放回入口并经 bus 同步内存阶段；`leads/*.glb` 接入；02/05/09 芯座位号用 `props.json seats`（UQ/V1/V2…）；报告草稿键与 Lane 4 对齐；sim 静态 import + `new Worker(new URL('./sim/worker.ts', import.meta.url), {type:'module'})` 或 sim 侧内联；合并 CONTRACT v0.4（删重复 §6.5、登记别名/故障码/单位、`chips`/`chipStatus`、ready 标志）并追加变更记录。**不跑 npm/tsc/vite**，改完写「待云端验证清单」到 app.md。
- **Lane 4 `ui`**：① 02.ts 按 §3.2 新口径改：guide「调静态工作点」done 判定 = `(q_C − q_E) ∈ [5.5,6.5]` 且 `(q_B − q_E) ∈ [0.55,0.75]`；表 2-1 的参考/提示改为 VCE≈6V（Vc≈8.1V, Vb≈2.46V, Ve≈1.80V，Vc 容差 ±0.5 合理区间如 7.9–8.4）；删除「Vc 6.0±0.5 目标 / 8.087 判未调好」错误文案。② chip-hint.ts：阶段从 bus `chip:phase`（或 read controller state）实时同步（tray/inspect/clamped/aligning/seated/misaligned/reversed/loose）；补夹持/对准/入座/压紧/拔出/换片按钮（与 Lane 3 uiController 对接）；插偏/插反/未压紧原因+恢复文案齐全。③ 报告草稿键与 `scoreSubmission` cell.key 映射：提供 `reportValueKey(courseId, cell)` → `page:field` 映射并写进 course/index.ts 供 app 用。④ 更新 ui.md 待云端验证清单（`pwsh tests/ui/run-tests.ps1` 需在云端跑，本地不跑）。
- **Lane 5 `scene`**：⏸ 保持暂停，不派任务；`art/lab/` 中旧 `render_fp_main*.png`（数电板书）待放行后重渲替换（见 D9）。
- **Lane 6 `props`**：仅文档/清单：在 `docs/deepseek/team/props.md` 增加「资产加载说明」——逐个列出 `props/*.glb` 是否使用 meshopt/Draco 压缩扩展（读 GLB JSON chunk 即可，纯静态）、加载器需要注册的解码器、坐标帧/单位约定；并列出 Wave 3 待办（不开 Blender、不跑导出脚本）。
- **Lane 7 `qa`**：① 写 `docs/deepseek/qa/CLOUD_VERIFY.md`：云主机验证包（需要哪些文件/目录、打包命令 zip/tar、`npm ci` / `npm run build` / sim 测试 / ui 测试 / E2E 命令、输出日志与截图回传清单 `docs/deepseek/qa/cloud-runs/<date>/`、失败判定）。② 新增问题单并更新状态：02 静态工作点口径（L7-027）、CONTRACT/阶段命名不一致（合入 L7-019 或新单）；将 L7-019…L7-023 标「修复中（Lane 3/2/4）」，L7-024 标「待 Blender 放行后重渲」，L7-017/026 标「Lane 3 加 ready 标志/重试后云端复验」。③ 新增芯片交互验收项（CHIP-01…CHIP-12）与 02 UCE 校验写入 ISSUES/E2E 规格。④ 写「Wave 1 已知结果与待验清单交接给 MainAgent」小节（放 `CLOUD_VERIFY.md` 顶部），**不在本机跑浏览器/测试**。

## 4. 已落盘基线（截至 2026-12-22 凌晨，全部保留）

- **SOP**：`docs/deepseek/sop/{00,01,02,05,08,09}-*.md`、`AUDIT-codex-flows.md`（27 条）、`ACCEPTANCE-matrix.md`。
- **sim**：`apps/lab-next/src/sim/{kernel,kit-data,network,solve,client,worker,types,index}.ts`；`tests/sim/**`（golden 21、golden-values 10、chip 12、client 2 共 45 例，上次本地真实结果 45/45；ID 校验 props.trainer.ports=354 缺失 0）。
- **app**：`apps/lab-next` 脚手架、`src/{main,types}.ts`、`src/core|scene|interaction|state|shell/**`；上次本地 `npm run build` 通过（44 modules，737.31 kB / gzip 201.87 kB）——但 QA 随后实测 tsc 又报 L7-019 两错，需本轮修复并经云端复验。
- **ui**：`apps/lab-next/src/course/**`（五课 CourseSpec：guide 7/9/8/13/7；tables 2/4/3/1/3；autoDemo 4/5/4/5/4）、`src/ui/**`（course-cards、handout-reader、report-reader、report-review、guide-timeline、chip-hint）；上次本地 `run-tests.ps1` 36/36。
- **props**：`apps/lab-next/public/assets/props/**`（33 GLB 全存在；props.json 含 trainer 354 端口、seats 13、kits、leads 12、boards 5、chips.uA741、tools.chip-clip；校验 missing=0/extra=0）；`art/props/{README.md,PORT-DIFF.md,previews/,tools/}`。
- **scene**：`apps/lab-next/public/assets/lab/{lab.glb（30,135,844 字节，28.7MiB 哈希与 lab-blender 一致）,anchors.json（12 锚点，2,510 字节，含 coordinateSystem/threeConversion）,textures/（13 张 PNG 含 blackboards/ 五课变体）}`；`art/lab/renders` 8 张：bench_closeup/scope_closeup/fp_main_1080/fp_main（12-22 00:18–00:25 重渲，1280×720 预览通过后单机位 1080p/1440p）与 aisle_forward（23:56 重渲）、teaching_wall/overview/window_side（Wave 1 成片，内容沿用）；未达标：降对象数（10014 objects、1,588,918 三角）待自定义 bmesh 合并，3s 首帧未实测。
- **docs**：`docs/deepseek/team/{TEAM,CONTRACT,TEAM_STATE,RESOURCE_POLICY,sop,sim,app,ui,scene,props,qa}.md`；`docs/deepseek/qa/{ISSUES.md,baseline/,walkthrough/}`；`docs/deepseek/RSI/{PLAYBOOK,STATE.json,QUEUE,LOG}.md`。
- **QA 问题单**：ISSUES 共 27 条（L7-001…L7-027；L7-027 为 02 口径错误，fixing；L7-019…023 fixing；L7-024/017/026 pending-cloud；verified 4 条）。

## 5. 关键环境事实

- 本地：Windows / PowerShell 7.6.4 / Node v22.23.2 / npm 10.9.8；Blender 5.3 在 `E:\Apps\Blender\blender-5.3.0-windows-x64\blender.exe`（**v2 起受控解禁：Preflight → `-t 4` → 单 Blender 进程**）；根 `node_modules` 有 three@0.187.0、esbuild@0.28.2；`apps/lab-next/node_modules` 已装 vite 5.4.21 / typescript 5.6 → 本地不跑 build/浏览器，交云端。
- 云主机：2 核 4G Linux，Node 22、Python 3.12、Playwright 1.66、chromium；无 Blender、无独显；**由 MainAgent 统一打包验证**。
- 提交：所有 lane 不提交；Chief 汇总后由 MainAgent 统一提交（禁止碰 main）。

## 6. 时间线

- 2026-12-21：建队 7 lane；Wave 1/2 产出落盘（SOP、sim 45 例、app 构建可用、ui 36 例、props 33 GLB、scene lab.glb + 渲染、QA 26 条问题单）；22:00 后因用户电脑重启全队暂停。
- 2026-12-21 23:59–00:00：QA 无头走查发现 L7-019…L7-026（构建 tsc 两错、worker 经典脚本、trainer meshopt 解码、chips 未装配、chip-hint 不同步、旧渲染图数电残留）。
- 2026-12-22：用户决定轻量重启；Chief 落盘 `RESOURCE_POLICY.md` 与本看板；Lane 1/2/3/4 激活轻量，Lane 7 只写云端验证包，Lane 5/6 Blender 部分继续暂停；派发 Wave 3 任务 D1–D9。
- 2026-12-22：查明 02 静态工作点冲突根因（`analog-course-guide.js:28` 的「C—E 约 6V」指 UCE，非 Vc 对地），Chief 订正 §3.2 口径。
- 2026-12-22 00:15：用户 v2 指令——本地显卡解禁（16G + RTX 2080S 8GB 专供），看门狗每 10s 写 `resource-log.csv`；Chief 同步 §0 与 Lane 5/6 状态，派 Lane 5 串行重渲、Lane 6 排队。
- 2026-12-22 00:30（Wave 3 收口）：Lane 1/2/3/4/7 全部完成代码/文档修复（本地未跑构建/测试，**全部待云端复验**）；Chief 集成复核发现 chip.ts 总线命令自触发递归 P0（`inspect()` 会被自身 `chip:inspect` 处理器立刻关闭、`seat/eject/return/cancel` 同步自递归、`clamp` 异步递归）并派 Lane 3 加 `emitOwn` 重入守卫 + uiController `cancel` 分支；Lane 4 chip-hint 反馈码双口径兼容。Lane 5 完成 4 张重渲并释放 Blender（资源峰值：Blender 工作集≈2.5GB、GPU 1.67GB、60°C，日志 0 WARN / 0 STOPPED / 9 次 preflight PASS），随后放行 Lane 6 串行执行 A/B/C。
- 2026-12-22 00:42（v2 里程碑）：本地受控 Blender 两段串行全部完成并释放——Lane 5 重渲 4 张成片（bench/scope 近景、fp_main_1080、fp_main 2560×1440）并同步 `public/assets/lab`；Lane 6 完成芯片夹精修、DMM 按钮、香蕉线蓝/灰/黄三色（leads 15、GLB 36）。`resource-log.csv` 累计 165 行：**0 WARN、0 STOPPED、19 次 preflight PASS**，当前 blender 进程 0、可用内存 ≈7.9GB、GPU ≈576MB、43°C。其余 lane 待命，**下一步：MainAgent 云端按 `docs/deepseek/qa/CLOUD_VERIFY.md` 验证回传 `cloud-runs/<date>/`，再按结果派修复/复验**；本地待排期：Lane 6 D 批量材质精修与 E 散件包、`render_teaching_wall/overview/window_side` 是否随新工程重渲、Lane 5 自定义 bmesh 降对象数。
- 2026-12-22 01:10（云端真实验证 · commit `cacd74c`）：MainAgent 推 `deepseek/lab-rewrite@cacd74c`，云主机 clone 实跑（云主机日志 `/home/user/cloud-ci/repo/docs/deepseek/qa/cloud-runs/2026-12-22/`）：通过 = npm ci 根+lab-next、`check:analog` exit 0、**sim 49/49 pass**、props validate missing=0、E2E 五课直达 5/5（ready 3.66–4.66s、pageErrors 0、badResponses 0、18 图）；失败 = **build tsc 15 错**（Lane 2 sim 14 + Lane 3 SceneApp 1）、**ui 40/42**（01 映射 2 fail，Lane 4）、**E2E chipFlow 12 张只是快照且全停在 lab.glb 加载中**（ready 过早 + `window.__lab` 缺 app/hudReadings/uce pending，Lane 3+Lane 7）、`run-e2e.mjs` repoRoot 少一级（Lane 7）、404×1（疑似 favicon，Lane 3+Lane 7）、validate-props 08 extra-in-sim 24 节点 + kits[].components 5 课缺失（Lane 2 + Lane 6）；`lab.glb ERR_ABORTED`×2 判为切课取消加载（expected）。

## 7. Wave 4 任务（12-22 云端真实验证反馈修复 → commit → 云主机 pull 复验）

| 编号 | 负责人（agent_id） | 任务 | 对应问题 |
|---|---|---|---|
| T4-1 | Lane 2 `s_000oiw2Gz87` | 修 sim 14 个 tsc 错误（kernel `n`、network `string\|undefined` 4 处、Q/OA 缺 `a/b` 5 处、solve `ChipPhase` 与 `Float64Array`）；静态复核同类构造点 | L7-019 |
| T4-2 | Lane 3 `s_000oiw2GDY7` | 修 `SceneApp.ts(191,87) TS2694 GLTF`；`window.__lab.ready` 改为 lab.glb 加载 settled 后置真；`window.__lab` 暴露 `app/chips/hudReadings/simOutput/chip{phase,state,rotationDeg,setRotationDeg}`；hint 按钮全流程可 DOM 点击驱动；index.html 内联 favicon 消 404；更新 CONTRACT v0.5/app.md | L7-019 / L7-029 / L7-031 |
| T4-3 | Lane 7 `s_000oiw2GUnJ` | `run-e2e.mjs` repoRoot 改四级；重写 chipFlow 为真实点击+状态断言（覆盖 CHIP-01…12）与 02 UCE 真值判定；CLOUD_VERIFY 删旧「两错已修」改 15 错真实记录 + Playwright-core/系统 chromium 准备说明；ISSUES 新增 L7-028…L7-032 等 | L7-029 / L7-030 / 文档 |
| T4-4 | Lane 6 `s_000oiw2Gfoc` + Lane 2 | Lane 2 定稿五课权威器件清单与 08 KIT 节点查表；Lane 6 据此补 `props.kits[].components` 并重跑 build_props_json/validate-props 使 extra-in-sim=0、无 components gap（等 Lane 2 完成后再派） | L7-032 |
| T4-5 | Lane 4 `s_000oiw2G26j` | 修 01 `reportValueKey/fieldRefMap` 28≠32 与 `fwd_13` 缺引用：32 格映射补齐、`scoreSubmission` 兼容 page:field 草稿；更新 ui.md | L7-028 |

> 纪律：本地只做轻量源码/文档编辑；严禁本地 build/tsc/浏览器/并行 npm；Blender 本轮不启用。修复完成后由 Chief 统一 `git add`/`commit`/`push` 到 `deepseek/lab-rewrite`（不碰 main），交 MainAgent 云主机 pull 复验。

### 7.1 Wave 4 执行结果（2026-12-22 01:35，已提交并推送）

- **commit `55b44c9`**（`cacd74c..55b44c9` 已推 origin `deepseek/lab-rewrite`；未碰 main）：60 files changed，含 Lane 2/3/4/7/1/6 全部修复与 `apps/lab-next/public/assets/lab/lab.glb`（Lane 5 bmesh 合并后 32,916,628 字节）。
- **本地轻量实跑（用户授权单次串行）**：`tsc --noEmit` **0 错**（Lane 2 跑过、Chief 在全部改动后再跑一次 exit 0）；sim `node --test` **49/49 pass** + `build-validate` missing=0 / 08 extra-in-sim=0；ui `node tests/ui/run-tests.mjs` **42/42 pass**（Lane 4 两次实跑，T4-5 与 T4-5b 后各一次）；props `validate-props.mjs` missing=0 / extra=0；`node --check run-e2e.mjs` pass。
- **未在本地执行（交云主机复验）**：`vite build`、dev/preview、Playwright E2E（smoke 5/5、chipFlow 12/12、uceCheck、404=0）。
- **T4 状态**：T4-1/T4-1c ✅；T4-2/T4-2b ✅；T4-3/T4-3b ✅；T4-4 ✅（kit-data 源自 sim + props kits components/boardParts）；T4-5/T4-5b ✅；T4-6 ✅（Lane 5：objects 10,014→8,010 −20%，三角 1,588,918→1,333,278 −16%，GLB 28.7→31.4MiB **+9.2% 反升**如实记录；锚点复核 ≤0.001m；重渲 teaching_wall/overview/window_side 3 张 1080p；Blender 已释放）；T4-7 ✅（Lane 1 SOP 复核，发现 02.ts 失真方向写反已由 Lane 4 修）；T4-8 ◐（Lane 6 D 14 件 → E 散件包 Blender 串行进行中）。
- **Lane 5 bmesh 合并结论**：减少对象数目标达成（−20%），但 GLB 包体反升 +9.2%（共享 datablock 实例被烘焙成显式顶点、合并网格丢未应用 bevel）；前端 3s 首帧未实测；后续靠保留实例化 + Lane 6 正式模型替换 7,720 占位件 + 贴图压缩解决（见 scene.md）。
- **提交后本地仅剩**：`art/lab/`（归档目录，未纳入 git，避免与 public lab.glb 重复占库）、Lane 6 D/E 新产出（待完成后再提交）。
## 8. Wave 5 任务（12-22 01:40，云端 Wave 4 复验部分通过，本地并行质量工作）

> 云端已回传（pull `55b44c9`，`/home/user/cloud-ci/repo`）：✅ `check:analog` exit 0；✅ sim 49/49；✅ props validate exit 0 missing=0/extra=0；✅ ui 42/42；✅ `npm run build`（tsc 0 错 + vite build）exit 0、dist 805KB；⏳ E2E preview 后台跑（swiftshader 单课 ~60s，全流程 8–10 分钟），result.json 待回传。
> 共享 Blender 锁已上线：`tools/blender-lock.ps1`（`-Action Acquire/Release/Status -Owner lane5|lane6`，锁文件 `docs/deepseek/team/blender.lock`；Lane 6 第一顺位，Lane 5 先做非 Blender 分析再拿锁；stale >10min 且无 blender 进程可接管；busy exit 2 禁止起 Blender）。

| 编号 | 负责人（agent_id） | 任务 | 状态 |
|---|---|---|---|
| T5-1 | Lane 6 `s_000oiw2Gfoc` | D 14 件旧 GLB 材质精修（psu 先只读核对同机型）→ E resistor/capacitor/diode/transistor 四组散件 GLB+manifest；每件 拿锁→Preflight→`blender -b -t 4`→校验同步→放锁→简报 | 01:40 已放行，进行中 |
| T5-2 | Lane 5 `s_000oiw2Gq5F` | 解决 lab.glb 包体反升（32,916,628 vs 30,135,844）：先非 Blender 解析 GLB 体积构成（按 mesh/accessor/贴图）；再保留共享 datablock 实例化复用、合并前应用 bevel 修改器、顶点去重、贴图无损优化；锚点 ≤0.001m、预览对比不降画质；同步 public/assets/lab + art/lab + scene.md | 01:40 已放行，进行中 |
| T5-3 | Lane 1 `s_000oiw2GBhX` | 五课 SOP 逐步核对：SOP 步骤/表单/判据/数值 ↔ `course/*.ts`、`solve.ts` golden、报告字段；清理 B2 三项可定稿部分；按 T5-SOP-xx 提案交 Chief | 01:40 已放行，进行中 |
| T5-4 | Lane 2 `s_000oiw2Gz87` | 读数链路核对：`nodeVoltages` 全仓引用键一致（02 B/C/E、05/09 B1/C1/E1+B2/C2/E2、表笔键）；默认工况数值 vs SOP；故障/无电源/芯片异常分支；补 sim 单测；单次 tsc + build + node --test | 01:40 已放行，进行中 |
| T5-5 | Lane 3 `s_000oiw2GDY7` | 芯片 12 步边界反馈（连点/取消/各态动作表/Esc/切课重置/旋转钩子/反馈码）+ 探针两阶段形状/ready 门控/failedAssets/console 与加载性能静态审计；修后更新 app.md 状态×动作真值表；单次 tsc | 01:40 已放行，进行中 |
| T5-6 | Lane 4 `s_000oiw2G26j` | 五课报告字段与评分全量核对（02/05/08/09 查同类漏格/共用/未解析引用）、输入边界、文案与 SOP 同步（09 八点 800–1300Hz、08 数值、02 失真方向、05 20lg）、报告页体验小改；单次 ui 测试 | 01:40 已放行，进行中 |
| T5-7 | Lane 7 `s_000oiw2GUnJ` | runner 与最新源码一致性复核；console/404/加载性能静态审计；ISSUES 归集（L7-033+ 或 T5-* 引用）、RSI 文档、测试补强；准备 E2E result.json 判读对照表 | 01:40 已放行，进行中 |

> Wave 5 纪律：各 lane 只改自己目录；不 build/dev/浏览器/并行 npm（单次 tsc 或单次 sim/ui 测试由对应 lane 串行跑）；Blender 仅 Lane 5/6 通过 `tools/blender-lock.ps1` 串行；不 git/不派生代理；新发现统一先报 Chief（`o_000oiwQChBT`），由 Chief 转 Lane 7 入 ISSUES 并派修。Chief 每 2–3 分钟同步本表。

### 8.1 Wave 5 进度快照（2026-12-22 01:50，Chief 每 2–3 分钟同步）

- **云端 E2E 进行中**：已截 `shots/course-01/02/05.png`（1600×1000），Chief 已读原图并定位展示级 P0。
- **新增最高优先任务（MainAgent 01:45 指令）**：
  - **T5-8（P0，Lane 4 主导）**：重做实验内 HUD 布局与对比度（`.lab-ui-root` 独立深色玻璃滚动面板、guide 与 chip 分栏、chip 2×2 按钮不换行、全套深底高对比）；并承接 SOP 归属 Lane 4 的 01/02/05/08/09 数值判据与文案修复（T5-SOP-01/02/03/05/06/07/08/09，T5-SOP-04 谓词部分视 ctx 情况）。
  - **T5-9（P0，Lane 3）**：改 `index.html` HUD 挂载布局（`--hud-left-w/--hud-right-w/--hud-top` 变量；timeline 左上独立列；hint 右列 readouts 下方；readouts id=`hud-readouts` 同宽；status 中部底部不压 guide；data-hud-region 属性）；相机初始完整工位入画 + 按剩余可视区 setViewOffset/lookAt + 曝光/灯光防过曝；并继续 T5-5 芯片边界审计。
  - **T5-10（P0 配套，Lane 7）**：`run-e2e.mjs` 增 `layoutCheck`：五区域两两不重叠/视口内/深底 alpha≥0.85 与 WCAG 对比度≥4.5/按钮不换行不溢出/1600×1000+1366×768 两视口；并归集 L7-033（HUD 叠层 P0）、L7-034（初始视角/曝光 P1）、L7-035（GLB 31.4MiB 首帧 P1）、T5-SIM-01、T5-SOP-01…10 到 ISSUES/RSI。
- **T5-4 Lane 2 完成**：修 **T5-SIM-01**（`solve.ts:102` `!anyMeasured` 提前返回致默认无表笔时 `nodeVoltages` 为空/02 UCE 读不到；移除门控，DC 无表笔照常求解，`base.nodeVoltages={}` 初始化）；新增 `tests/sim/node-voltages.test.ts` 5 条；本地实跑 **57/57 pass**（golden 20、golden-values 11、chip 12、client 6、uce 3、node-voltages 5）、build-validate missing=0/extra=0、tsc 0 错；02 无表笔 B=2.464/C=8.096/E=1.803 → VCE=6.293/VBE=0.661。已派 T5-4b：固化 SOP 参考值（01 0.652；02 |Av|20.45/Ri 7.48k/Ro 2.37k；05 分档 25.32/0.4099/35.8 与 26.18/0.0022/81.2；08 0.0091/0.0692/0.0111；09 8.660/5.49/0.167/0.92/648Hz）为 sim 测试并给容差建议。
- **T5-3 Lane 1 完成**：五课 SOP 逐步核对落盘 `AUDIT-codex-flows.md` §10（10.1 已对齐/10.2 未同步 10 条/10.3 B2/10.4 真实感缺口 6 条）；B2 三项（05 实物 RB1/RB2、08 K1/K2 映射、09 反馈节点）源码无依据，维持待实测/待器件标定，不编造。
- **T5-2 Lane 5 里程碑 1（非 Blender 诊断，未起 Blender）**：`lab.glb` 32.92MB 反升两层原因——① 仪器/芯片占位未做 mesh 实例化复用（40 工位×重复部件显式网格，约 **20.4MB/63%**；7,181 带网格节点只共享 57 个 mesh），Wave3 已存在；② Wave4 环境合并增量 +1.9MB（属性字节 +2.32MB，合并前未应用 bevel 有外观降级风险）；BIN 28.63 vs 24.81MB，nodes 7,971 vs 9,975，meshes 4,958 vs 6,622，images 仅 8 张约 485KB/1.5% 非来源。计划：① 仪器部件显式共享 mesh datablock 恢复实例化导出（预计回收 ~19MB）；② 合并前应用 bevel/weighted-normal+bmesh 焊接去重，只合并唯一静态装饰；③ 贴图无损重编码（低收益）；④ 仍 >30MB 再精简占位内部不可见细节；目标 ≤30MB 争取 20–25MB；导出后 diagnose+verify_anchors（≤0.001m）+720p overview 对比。诊断脚本 `diagnose_glb.py/diag_aggregate.py/diag_inst.py/diag_share.py` 已落 `lab-blender/`，结论入 scene.md §2.1b/§7。等待 lane6 放锁。
- **T5-1 Lane 6 D-1 批次完成**（trainer/case/scope/afg）：发现源 blend 是整机/整场景未裁剪模型，直接导出会丢 extras 且节点暴涨（scope 16→313、trainer 20→842）→ 改「旧 GLB 导入→材质归一化→导出」路线（保留几何/节点/extras 契约）。trainer 跳过（legacy 是 meshopt 重打包，Blender 往返 6.45MB→25.8MB 4× 膨胀；已还原基线 meshopt GLB 6,452,776B，20/12 节点未改材质）；scope 4.014→4.159MB（16/12，extras 保留）；afg 3.194→3.311MB（27/24）；case 6.432→6.560MB（90/90）；props validate missing=0/extra=0。继续 D-2：psu 先只读 inspect、后 millivolt/kits 01/02/05/08/09/UA741/trays sample/rc，再 E 四组。

- **01:44 T5-1 Lane 6 D 批完成（14 件，锁已释放，blender 0，0 WARN/0 STOPPED）**：重出 13 件（legacy 导入→材质归一化路线，节点/网格/extras 契约逐件核对）：case 6.432→6.560MB(90/90)、scope 4.014→4.159MB(16/12 extras 全留)、afg 3.194→3.311MB(27/24)、psu 1.200→1.225MB(166/161)、millivolt 1.410→1.405MB(244/238)、kit-01 956.6→967.1KB、kit-02 1.571→1.620MB、kit-05 1.668→1.700MB、kit-08 1.908→1.940MB、kit-09 2.077→2.144MB、UA741 38.12→38.11KB、tray-sample 118.0→114.7KB(41/15)、tray-rc 340.4→329.9KB(68/47)；trainer 跳过（legacy meshopt 往返 4× 膨胀，保留基线 6,452,776B meshopt）；psu 源 blend 只读核对非同机型（缺 negativeVoltage/negOn/panel_label），未走 blend；build→validate（本侧+sim）missing=0/extra=0；`props.md §1.2c/§4/§6/§7` 已回写。**继续 E：resistor/capacitor/diode/transistor 四组 → `props/discrete/` + manifest**（每件拿锁/Preflight/释放）。

- **01:50 T5-4b Lane 2 完成**：新增 `tests/sim/reference-values.test.ts` 8 条固化 SOP 参考值，本地 **65/65 pass**（golden 20、golden-values 11、chip 12、client 6、uce 3、node-voltages 5、reference-values 8）、build-validate missing=0/extra=0。核对表：01 0.652 V(0.4–0.9)；02 |Av| 20.45(rel .15)、Ri 7.48k/Ro 2.37k(rel .20)；05 尾电阻 25.32/0.4099/35.8 dB(30–40)，恒流源 26.18/0.0022/81.4 dB(75–87，参考 81.2)；08 调零 0.0111 V(<0.05)；09 Uo 8.6597 Vpp、AuF 5.49、F 0.1667、AuF·F 0.915(rel .15)。**重要发现**：08 积分/微分当前模型输出 **1.7407/0.6916 Vpp**，与 SOP 归档 0.0091/0.0692 不符（积分 RC 未按板标定，模型近似非 bug）→ 评分改用方向门 >0.0005 Vpp，不得用绝对参考值；09 极限环 648Hz 仅披露不进判分，对外频率 994.7Hz。另报 `src/ui/report-reader.ts:210` tsc 错（`inputmode: string|undefined`）归 Lane 4 修。已派 Lane 4 修正判据口径、Lane 1 更新 SOP 08 口径。
- **01:48 云端 E2E 快照（我切 vm 读）**：shots 已出 course-01/02/02-uce/05/08/09 共 6 张，`result.json` 尚未生成（E2E 仍在跑）；截图仍见白屏感 3D（大片浅灰墙/背板、仪器贴底被裁）与旧 HUD 叠层（待 T5-8/T5-9 修复后云端复验）；读数卡显示万用表/毫伏表 `----`、电源未上电、起振否。已将具体观测转 Lane 3（用 Box3+anchors 重定机位、ACES 曝光/降光强、等 lab.glb 后可读）。

- **01:56 T5-5/T5-9 Lane 3 完成**：芯片状态机边界加固（T5-APP-01…06：`busy` 重入锁、非 inspect 忽略再点、eject 复位托盘、cancel 持久化清空+复位、全监听 dispose 退订+`disposed` 守卫、反馈码 `chip_reversed/chip_misaligned/chip_loose` 双口径）；`index.html` HUD 挂载新布局（`--hud-left-w/--hud-right-w/--hud-top`、timeline 左列、hint 右列读数卡下、status 居中两栏间空隐藏、两档媒体查询）；读数卡 `#hud-readouts`+`data-hud-region="readouts"` 同宽深底；相机改用 `lab.glb` `Box3` 包围盒 + `anchors`（`trainer.slot`）`setOverview` 斜前上方（dist=clamp(对角×1.0,1.6,3.2)，俯角 28–30°，FOV45）+ HUD 剩余可视区 `setViewOffset`（x∈[左宽+16,W−右宽−16]、y∈[56,H−40]），resize/进课/?lab=08 重算；灯光曝光下调（exposure 1.0、hemi 0.45、key 1.0、fill 0.25）；manifest 探测 `Promise.all` 并行。真值表入 `app.md §8.1`，CONTRACT 升 v0.5.2。观察项 T5-APP-10（shell/uiController 单例订阅无 dispose，不重复触发）、T5-APP-11（chips 状态跨课持久——runner 依赖重进可读，Chief 决定保持现状）。注意：Lane 3 本机缺 typescript/vite/@types 无法本地 tsc，以云端 build 为准。

- **02:04 T5-8 / T5-6 / SOP 口径 Lane 4 完成**：① HUD 新样式落 `src/ui/**`（guide/chip 深底 rgba(10,15,22,.90/.92)+blur12、`data-hud-region="guide"/"chip"`、独立纵向滚动、标题 #fff/正文 #c9d4de/提示 #fbbf24、chip 反馈色 ok/error/warn/recovery、`chip-hint` 2 列 grid 按钮 nowrap min-height 38px 单按钮跨满、两档媒体查询）；② 报告字段/评分：05 分档 CMRR 区间 30–40 / 75–87 dB + Ad/Ac rel .15；02 gain rel .15 / Ri 7.48k / Ro 2.37k rel .20 并移除谓词悬空 `in_`；01 二极管正向 band 0.4–0.9 V + VT1 浮置披露；08 积分/微分按 T5-3b 退回 text 只判方向门 >0.0005 Vpp（未写 0.0091/0.0692 进 num 判据）、调零判据 **<0.05 V**（原兜底 0.025 订正）；09 反馈 Ui .500/Uo 2.745/Uf .499/RF+RP 6kΩ/AuF 5.49 rel .15、F 0.167 绝对误差 <0.001、闭环 Uo 8.660 Vpp rel .15、648Hz 仅披露；`parseNumeric` 兼容全角/尾随单位/科学计数 + 回归用例；③ T5-UI-07 `report-reader.ts:208-209` tsc 索引签名错误已修（T5-SIM-05 关闭）。本地实跑 **ui 46/46 pass**（duration 203.3ms）、全仓 `tsc --noEmit` **exit 0**。问题单 T5-UI-01…11 已报（T5-UI-08 02 RC/RL 逐档黄金待 Lane 2；T5-UI-09 09 静态六格待 B2；T5-UI-11 02–09 框位对位待云端 E2E；T5-SOP-04 谓词读 sim 状态待 Lane 3 补 ctx）。

- **02:08 T5-2 Lane 5 里程碑 2（第一版优化已导出并同步，锁已释放给 Lane 6）**：`lab.glb` **19,889,424 B（18.97 MiB）**，Wave4 32.92→19.89MB（**−39.6%**），亦低于 Wave3 30.14MB；objects 8,010 / mesh_objects 7,181 不变，evaluated_triangles 1,333,278→1,456,450（bevel 重新烘焙进几何，非减画质），GLB meshes 4,958→**1,116**，跨工位共享 mesh 57→**175**，仪器/占位几何 20.89→**2.07MB（−90.1%）**；剩余：合并环境 10.40MB、other 5.08MB、板书 0.91MB、凳子 0.29MB；内嵌贴图 485KB 未动；animations 0。手段：`bake_shared_modifiers()` 按 mesh datablock 把依赖图评估网格（含 bevel/weighted-normal）固化一次，工位实例共享同一 mesh，glTF 多 node 引用同一 mesh，消除修改器逐实例扇出；未用 join；保护对象未合并。复核 `verify_anchors.py` 8 锚点 OK 偏差 ≤0.001m、`inspect_scene.py` 分区 06=7,720 等、Cam_Overview 1280×720 预览 Read 自检无黑屏缺件/倒角旋钮屏幕保留。三方 SHA-256 前缀 5BA9CB77 一致；`public/assets/lab`+`art/lab` 已对齐（backup `lab.blend.bak-wave4`/`lab.glb.bak-wave4` 保留）；0 WARN/0 STOPPED；一次 0xC0000005 间歇崩溃（未落盘，第二次成功）。本轮暂不全机位 1080p 重渲。
- **02:08 T5-9 Lane 3 相机修正完成**：弃用房间包围盒（原 `box.min.y+size.y*0.45` 把注视点放到 1.62m 墙/黑板中部是白墙根因）；改锚点实算：`trainer.slot` three (6.20,0.7915,-4.52)，学生侧 three **-Z**，`target=(ref.x,ref.y+0.10,ref.z)`（y≈0.89m 台面），`pos=target+(0,+0.85,-1.35)`（y≈1.74m、俯角≈31°、距离≈1.60m、FOV45），加 `snap()` 首帧就位；`setViewOffset` 可见区 x=左宽+16,y=56,w=W−左宽−右宽−32,h=H−顶栏−40 保留。**Chief 本地核验：`tsc --noEmit` exit 0（Lane 3+4+2 全部改动后）**。
- **01:53 云端 E2E 进行中（Chief vm 读）**：shots 已出 smoke 5 课 + course-02-uce + chip-01-inspect/chip-05-seated/chip-06-eject/chip-07b-recover，进程 `run-e2e.mjs --server preview` 仍在跑，result.json 未生成。截图显示 chipFlow 已真实推进过 CHIP-05/06/07b（旧代码 55b44c9 的相机/HUD 仍旧，等 Wave 5 推送后复验）。

### 8.2 Wave 5 收口（2026-12-22 01:58，已提交并推送）

- **提交 `a0f4632`** 已推 origin `deepseek/lab-rewrite`（`9611b44..a0f4632`，未碰 main）：87 个文件，含 HUD 布局/相机修复、芯片边界加固、sim 读数链路+参考值测试、ui 报告字段/评分与解析归一、Lane 7 layoutCheck+ISSUES 71 条、Lane 6 D 14 件（13 重出+trainer 保留 meshopt）+ E 4 组散件（`public/assets/props/discrete/*` + `discrete-manifest.json`，staged 未入 props.json）、Lane 5 优化 `lab.glb`（19,889,424 B，四方 SHA 前缀 5BA9CB77 一致）、`tools/blender-lock.ps1`、全部文档。
- **本地最终门禁（Chief 串行实跑）**：全仓 `tsc --noEmit` **exit 0**；ui **46/46 pass**；sim **65/65 pass**（golden 20、golden-values 11、chip 12、client 6、uce 3、node-voltages 5、reference-values 8）；`build-validate` exit 0（missing=0/extra=0）；props validate missing=0/extra=0；`node --check run-e2e.mjs` exit 0；Blender 0 进程、锁 FREE、watchdog 0 WARN/0 STOPPED。
- **ISSUES/RSI**：71 条（fixing 21 / fixed-pending-cloud 20 / openReview 8 / pending-cloud 3 / verified 4）；P1-fixed 14、P2-fixed 5、P2-open 11、P3-open 2；T5-SIM-05 由 T5-UI-07 关闭。
- **云端旧提交 55b44c9 E2E（仍在跑，非本提交）**：smoke 五课截图已出；chipFlow 已真实推进到 chip-08b-recover（覆盖 CHIP-01/05/06/07b/08b），result.json 待生成；该结果只反映 Wave 4 提交，Wave 5 推送后需重新 pull `a0f4632` 复验（重点看 layoutCheck 7 轮、新机位/HUD 截图、19.89MB lab.glb 首帧耗时、chipFlow 14 步、sim 65/65、ui 46/46、build exit 0）。
- **遗留/待云端**：T5-APP-11 切课持久化保持现状待产品确认；T5-UI-08 02 RC/RL 四档黄金、T5-UI-09 09 静态六格/反馈实物节点、T5-UI-11 02–09 框位对位、T5-SOP-04 谓词接 sim 状态（需 Lane 3 暴露 ctx 字段）；E 散件接入 props.json 与插入锚点待消费链路；trainer 保留 meshopt 基线；psu 源 blend 非同机型；其余 1080p 成片沿用 Wave4；`art/lab/` 仍 untracked（归档目录，避免与 public lab.glb 重复占库）。

### 8.3 Wave 6 收尾（2026-12-22 02:20 启动）

- 云端复验进度（MainAgent 回传 @02:19，基于 `6e7dbe3`）：`npm run check:analog` exit 0、sim 65/65、props validate 0/0、ui 46/46、`npm run build` exit 0（tsc 0 错 + vite 810KB）；E2E preview 后台运行中（含 layoutCheck 7 轮、chipFlow 14 步、UCE）；旧提交 55b44c9 的 E2E 最终超时 124（smoke 5、chipSteps 14、chipFailed 8、uce fail）。
- Wave 6 lane 分工：Lane 7→layoutCheck 1366×768 覆盖与按钮溢出审计；Lane 6→discrete 4 组接入 props.json/消费链路/锚点 + D 批次回归校验 + props.md；Lane 2→T5-UI-08 02 四档黄金、T5-UI-09 09 静态六格真值固化（给 Lane 4 字段表）；Lane 3→T5-SOP-04 ctx 状态快照暴露（psu/afg/leads/trainer/chip）；Lane 1→FINAL_ACCEPTANCE.md + DELIVERY.md + B2 口径 + README 入口；Lane 5→tools/preview-lab-next.ps1/.sh + check-lab-next.ps1 + apps/lab-next/README。Lane 4 待 Lane 2/3 结果后回填判分与 SOP-04 谓词。

### 8.4 Wave 6 收尾完成（2026-12-22 03:0x，已提交推送）

- **云端首轮 `6e7dbe3` E2E 根因（MainAgent 实测）**：Wave5 后 swiftshader 软件渲染下整帧渲染循环占满 GPU 进程 → `page.screenshot` 等字体 30s 超时、evaluate 卡顿、就绪 141–167s；且与 props GLB 解码争用致 `loadGltf` 9s 超时、6 项 failedAssets 降级。另有 runner 真 bug：1366×768 分支误用 `context.setViewportSize`（Playwright BrowserContext 无此 API）抛错并级联关闭上下文。
- **修复（已入 `1ce984f`）**：`SceneApp.ts` 加 `setRenderPaused()/renderOnce()`、`loadProps` 开始暂停整帧循环、`signalReady` 恢复、`loadGltf` 超时 9s→30s、状态文案 29.9→19.0 MiB；E2E `run-e2e.mjs` ready 后 `freezeRender()`、`shot()` 前 `renderOnce()`、`page.setViewportSize` + try/finally 复位 1600×1000 + 失败隔离、`_mock-api-check.mjs` 静态校验（PASS）、截图 60s + animations disabled + caret hide；HUD 三面板去 `backdrop-filter` 改实底 rgba .94（Lane 3/4）。云端实测 `?lab=01` 141s→67s、`failedAssets=[]`、1600×1000 截图 16.8s、1366×768 12.9s。
- **机位修正（已入 `7e85ba5`）**：首张新截图中 `bench.seat` 凳背挡中央 → `cameraRig.setOverview` 改斜前方：`target=(ref.x+0.02, ref.y+0.08, ref.z)`、`pos=(ref.x+0.62, target.y+0.78, ref.z-1.40)`（距离≈1.70m、俯角≈27°、x 偏移可调 0.62–0.75），FOV 45 不变。
- **Wave 6 lane 结果**（全部已入本轮收尾提交）：
  - Lane 7：layoutCheck 扩为 **11 轮**（1600×1000 五课+chipFlow 开始前 6 轮、1366×768 五课 5 轮），新增按钮 scrollW/clientWidth 遥测/nowrap、guide 滚到底、读数卡行/span 溢出、HUD 无 backdrop-filter 性能守卫；RUBRIC/spec/ISSUES/RSI 同步，total 72（P1-fixed 15、fixedPendingCloud 24、openReview 5、fixing 21、pendingCloud 3、verified 4）。
  - Lane 6：discrete 4 件接入 `props.json` 顶层分区 + `propsStage.ts`/`manifest.ts`/`SceneApp.mountDiscrete()`（默认隐藏，`showDiscrete/hideDiscrete`，`__lab.discrete`），台面左前空位锚点 4 处（Z-up [5.34,4.34,0.7875]/[5.46,4.34,0.7875]/[5.34,4.42,0.7875]/[5.46,4.42,0.7875]）；新增 `art/props/tools/validate_props_wave5.mjs`（D14+E4 18 件回归 PASS 18/18）与 `WAVE5-PROPS-DIFF.md`；props validate 0/0；INSERT_POINT 散件插入定位待消费链路。
  - Lane 2：02 RC/RL 四档 |Av| 真值 10.25/13.93/8.31/6.84（rel .15）；09 静态六格 DC 2.135/7.224/1.481/1.410/4.437/0.750（仅 VBE/不顶轨门，绝对值披露）；sim 65→**67/67**。
  - Lane 3：`ctx.lab` 只读快照（psu/afg/leads/trainer/chip/sim，CONTRACT **v0.5.3** §6.5.8、app.md §8.5）；移除 readouts blur。
  - Lane 4：02 四档 `rc_gain` rel .15 判分、rc_in/rc_out 仅披露；09 六格 VBE 门（B−E∈[0.55,0.75]）+ 集电极不顶轨（0.05–11.5V），guideFields 显式映射（静态六格 0–5、反馈六格 17–22）；T5-SOP-04 五课谓词挂 `ctx.lab`（railOn/afgEn/leads/switchOn/chipSeated）；chip-hint 长按钮跨两列 + ≤1500px 12px 防溢出；ui 46→**49/49**。
  - Lane 1：`docs/deepseek/FINAL_ACCEPTANCE.md`（七章验收清单，G6–G10 待云端回填）、`docs/deepseek/DELIVERY.md`（本地/静态托管/功能地图/FAQ/5 分钟走查）、根 README lab-next 入口、B2 口径统一；vite dev 5193 / preview 4173 / base './'。
  - Lane 5：`tools/preview-lab-next.ps1`/`.sh`、`tools/check-lab-next.ps1`、`tools/README.md`、`apps/lab-next/README.md`（ps1 语法 0 错；未起服务/未实跑构建）。
- **本地最终门禁（Chief 串行实跑）**：tsc exit 0；ui **49/49 pass**；sim **67/67 pass**；build-validate exit 0（missing=0）；validate-props 对齐；`validate_props_wave5.mjs` 18/18 PASS；`node --check run-e2e.mjs` exit 0；`_mock-api-check.mjs` PASS。
- **待云端**：以新 HEAD（`7e85ba5` 后）pull 复跑全套 —— 期望 sim 67/67、ui 49/49、build exit 0、E2E smoke 5/5、layout **11/11**、chipFlow 14/14、uce pass、badResponses/404/pageErrors=0，`E2E_READY_TIMEOUT=240000`；回传 result.json 与 `shots/course-01.png` 复核新机位（凳子靠背应在左缘外）。FINAL_ACCEPTANCE §② G6–G10 与 §⑥ 待回填。

## 8.5 最终验收 · DONE（2026-12-22 04:32 UTC+8）

- **STATUS: DONE**；最终源码提交 `56e366e` 已推送 `origin/deepseek/lab-rewrite`（含 `d9126b6` 1366×768 hotfix）；`main` 基线 `9936f92` 未触碰。
- **本轮修复（`56e366e`）**：① PSU 引线接入仿真（`adaptInput` 识别 `device:'psu'` 的 `+`/`GND`/`−`，`powered` 按 `node(pin)` 与 `negMinus/negCommon` 判定）；② `AutoDemoStep.leads` + 02/05/08/09 自动演示同步接好 PSU→KIT 引线，新增 `leads:changed` 事件刷新场景导线；③ 08 芯座 `chipStatus.UQ` 始终计算且 `ok` 与上电解耦，移除 `uA741` 占位；④ 1366×768 `#shell-hint top=276px` 避开 08 六行读数卡；⑤ 新增 `tests/sim/auto-power.test.ts`。
- **云端最终门禁（`cloud-runs/2026-12-22/`，全部 exit 0）**：`check:analog` exit 0；sim **69/69**；props validate **missing=0/extra=0**；ui **49/49**；`npm run build` exit 0（index 6.03KB / css 7.94KB / js 820.68KB gzip 231.25KB）。
- **云端最终 E2E（preview）**：`result.json` **`ok=true`、`failures=0`**——smoke **5/5**、chipFlow **15/15**、layout **11/11**（1600×1000 六轮 + 1366×768 五轮）、uce **pass**（B=2.468/C=8.089/E=1.807 → VCE=6.282 / VBE=0.661，powered=true）、pageErrors=0 / requestFailed=0 / badResponses=0；三模式按钮与自动演示 step2 上电断言全过。
- **截图人工复核**：`shots/course-01.png`（HUD 实底清晰不重叠、工位完整）、`course-02-uce.png`（前两步打勾、正电源已上电）、`chip-01-inspect.png`（µA741CN 丝印/引脚特写）、`chip-07-reversed.png`（反插红色告警 + 恢复按钮）。
- **最终验收文档**：`docs/deepseek/team/FINAL_ACCEPTANCE.md`（定稿报告）；`docs/deepseek/FINAL_ACCEPTANCE.md`（G1–G10、C1–C6 已回填，总体结论通过）。
- **停止条件**：完成标准 8 项全部满足；按用户约定停止每小时持续任务（删除 cron `19216283933186`）。
