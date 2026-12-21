# RSI 待办队列（QUEUE）

> 状态：open / fixing（修复中，待云端复验）/ fixed-pending-cloud（已修待复验）/ pending-cloud（待云端复验）/ verified。归属 lane：1 sop · 2 sim · 3 app · 4 ui · 5 scene · 6 props。
> 口径见 `PLAYBOOK.md`；问题明细见 `docs/deepseek/qa/ISSUES.md`。
> Wave 4 收口：32 条 = P0×2 open / P1×7 open（旧版基线）/ P1×9 fixing / P1×2 fixed-pending-cloud / P1×1 pending-cloud / P2×5 open / P2×2 pending-cloud / verified×4。
> 本地不跑构建/浏览器；修复项统一在 MainAgent 云端打包后复验，命令见 `docs/deepseek/qa/CLOUD_VERIFY.md` §4.8。

## P0 — 阻断独立完成 / 教学正确性硬伤（open）

| ID | 课程/模式 | 问题摘要 | 归属 lane | 状态 | 复验要点 |
|---|---|---|---|---|---|
| L7-001 | 08 / 引导·芯片 | 芯片缺抬起查看/旋转看丝印；插片只判方向不判对位/压紧；无真实电气后果；缺拔出/换芯片/空座完整流程 | 3 app · 6 props · 2 sim · 4 ui | open | 对照 e2e `chip-flow.e2e.spec.md` CHIP-01…12 全用例通过；插反/插偏/未压紧有反馈且可恢复；Esc 复位；sim 故障码已备（49/49），待 L7-029 打通真机复验 |
| L7-002 | 全课程 / 自由+引导 | 重启后导线、仪器档位、开关、芯片安装状态全部丢失，仅报告值持久化，无法续做 | 3 app | open | 刷新/重进后台面包状态（含芯片、跳线、仪器）可恢复；报告与台面包状态分别存版本；新版 save.ts 待复验覆盖范围 |

## P1 — 流程死路 / 反馈不足 / 文档不一致

### 旧版基线待复验（open）

| ID | 课程/模式 | 问题摘要 | 归属 lane | 状态 | 复验要点 |
|---|---|---|---|---|---|
| L7-005 | 02/05/08 / 引导 | 接线错/未共地/未供电时步骤停在 waiting，无明确纠错路径与后果说明 | 2 sim · 3 app | open（旧版基线） | 每类错误有具体告警与处置提示；可恢复到可测量状态 |
| L7-006 | 01 / 引导 | 毫伏表量程阈值与讲义档位对应未核验；二极管 1/2/3 组合缺对照表 | 4 ui · 1 sop | open（旧版基线） | 量程表/讲义/仿真三者一致；器件判断有可对照标准 |
| L7-007 | 全课程 / 记录 | 两套记录表实现并存，持久化键口径不一致，易改错 | 4 ui | open（旧版基线） | 新版保留唯一实现；字段映射与持久化键口径写进契约 |
| L7-008 | 全课程 / 自由模式 | 自由模式无任务清单/完成度/复核入口，做完无法回看得分 | 4 ui · 3 app | open（旧版基线） | 自由模式有清单与记录闭环；提交后可复核失分项 |
| L7-009 | 09 / 引导·阻容并入 | 并入件接线靠端子等价判定；错接/重复并入无告警；套件与 props.json 端口对齐待核 | 6 props · 2 sim | open（旧版基线） | 端口 ID 对齐；非法并入有拦截与提示 |
| L7-010 | 全课程 / 通用 | 仅鼠标交互，键盘/读屏覆盖不全；任务书两套数组后覆盖残留 | 3 app · 4 ui | open（旧版基线） | 基础可访问性项齐全；任务书单一事实来源 |
| L7-011 | 场景 / 通用 | 逐课板书截图核验模电主题；排除沿用数电板书 | 5 scene | open（部分核验） | 三张机位板书已核验模电；fp_main 另立 L7-024；01/05/08/09 GLB 待真机截图 |

### 修复中（fixing，待云端复验）

| ID | 课程/模式 | 问题摘要 | 归属 lane | 状态 | 复验要点 |
|---|---|---|---|---|---|
| L7-019 | 新应用 / 构建 | build exit 2，tsc 15 错误：SceneApp GLTF 类型 1（L3）+ kernel DeviceModel.n、network 节点 a/b 与 string\|undefined、solve phase/Float64Array 14（L2） | 2 sim · 3 app | fixing（D1） | `tsc --noEmit && vite build` exit 0，dist 产出 |
| L7-020 | 新应用 / 仿真 | Worker 以经典脚本加载报 SyntaxError；求解挂起且不回退同步 | 3 app · 2 sim | fixing（D2） | 模块 Worker 可用；失败自动回退 solveCourse；HUD 读数不挂起（sim 49/49 内核已通过） |
| L7-021 | 新应用 / 器材 | trainer.glb meshopt 未注册解码器；afg.glb 间歇 Failed to fetch，回退占位块 | 3 app · 6 props | fixing（D3） | 压缩 GLB 可解码；器材加载有重试/降级且不阻塞其余装配 |
| L7-022 | 新应用 / 08 芯片 | 芯片控制器工位未装配：探针 9s 后 app.chips 仍 undefined | 3 app · 6 props | fixing（D4） | assembleChips 完成；托盘芯片/芯座/夹具可拾取触发全流程 |
| L7-023 | 新应用 / 08 芯片 | 提示条阶段不同步控制器内存态；缺夹持/入座/压紧操作入口 | 4 ui · 3 app | fixing（D5） | 提示条随托盘/查看/夹持/对准/入座/压紧/拔出更新；每阶段有可操作入口 |
| L7-027 | 02 / 静态工作点 | SOP/UI 曾把 UCE≈6V 误写为 Vc 对地 6V；合格判据 VCE=C−E∈[5.5,6.5]、VBE=B−E∈[0.55,0.75] | 1 sop · 2 sim · 4 ui | fixing（D7） | 02 UCE 断言通过（nodeVoltages B/C/E）；引导/记录表不再以 Vc 对地对标 6V |
| L7-028 | 01 / 报告草稿 | ui 两例 fail：reportValueKey/fieldRefMap 键映射非法（引用 28≠格数 32）；草稿反向映射缺 fwd_13 | 4 ui | fixing | ui 42/42 |
| L7-029 | 08 芯片 + 02 读数 | E2E chipFlow 仅快照未真正验证；ready 在 lab.glb 加载完成前置 true；旧快照 __lab 缺 app/hudReadings，uceCheck 恒 pending（v0.5 探针待落地，SceneApp 需补 setRotationDeg 转发） | 3 app · 7 qa | fixing | ready 加载完成后置 true；__lab 暴露 hudReadings/simOutput/chip 探针；SceneApp 公有转发 app.setRotationDeg；CHIP-01…12 按真实状态机断言通过、uce pass |
| L7-032 | 新应用 / props 契约 | 08 extra-in-sim 24 个 KIT.R*/C*/K* 节点；五课 kits[].components 缺失提示 | 2 sim · 6 props | fixing | missing=0、extra-in-sim=0、components 无缺口或白名单 |

### 已修（fixed-pending-cloud，待云端复验）

| ID | 课程/模式 | 问题摘要 | 归属 lane | 状态 | 复验要点 |
|---|---|---|---|---|---|
| L7-030 | 测试工程 / runner | run-e2e.mjs repoRoot 少一级；仓库内已改四级 | 7 qa | fixed-pending-cloud | E2E 正常取到仓库根与产物目录 |
| L7-031 | 新应用 / 首屏 | 控制台 1 条 404（疑似 favicon）；Lane 3 已在 index.html 加 `<link rel="icon" href="data:,">` 消除 | 3 app · 7 qa | fixed-pending-cloud | badResponses/404=0 |

### 待云端复验（pending-cloud）

| ID | 课程/模式 | 问题摘要 | 归属 lane | 状态 | 复验要点 |
|---|---|---|---|---|---|
| L7-024 | 新场景 / 板书 | render_fp_main 黑板/投影仍为数电逻辑（74LS00/NAND/Y=AB/VCC=+5V） | 5 scene | pending-cloud（D9） | 新工程成片已是模电；旧 fp_main 残留待 Blender 放行重渲替换 |

## P2 — 打磨项

### open（旧版基线 / 跟踪）

| ID | 课程/模式 | 问题摘要 | 归属 lane | 状态 | 复验要点 |
|---|---|---|---|---|---|
| L7-012 | 05 / 引导 | 共模/差模与恒流源切换提示偏文案化，板上开关反馈不直观 | 4 ui · 1 sop | open（旧版基线） | 切换有可见状态与原理说明 |
| L7-013 | 工程 / 通用 | 旧版 package.json 缺 `type: module` 警告；产物与源码防漂移 | 3 app | open（旧版基线） | 警告消除；新版独立工程未复现 |
| L7-014 | lab2d / 知悉 | 2D 仅实验二；万用表无二极管/Ω/AC；其余四课无 2D 版本 | 4 ui（知悉） | open（知悉） | 不阻断 3A 主线；记录能力边界 |
| L7-015 | 09 / 报告·反馈 | 反馈系数 F 口径与讲义公式对齐；思考题关键词偏窄 | 2 sim · 4 ui | open（旧版基线） | 公式/取值/评分口径一致；语义判分 |
| L7-025 | 新应用 / 09 内核 | 全闭环极限环≈648 Hz，简化 BJT 模型已知局限 | 2 sim | open（跟踪） | 对外报解析标称；模型增强后复测 |

### 待云端复验（pending-cloud）

| ID | 课程/模式 | 问题摘要 | 归属 lane | 状态 | 复验要点 |
|---|---|---|---|---|---|
| L7-017 | E2E / 截图基线 | 缺场景 ready 事件；无头靠固定等待；RAF 帧率未采样 | 3 app · qa | pending-cloud（D6） | 暴露就绪标志/调试句柄；就绪后截图；FPS 采样 |
| L7-026 | 新应用 / 首屏 | 29.9 MB 场景 GLB 加载偏慢，直达偶发 Failed to fetch / 超时 | 5 scene · 3 app | pending-cloud（D6） | 进度态/重试/预取；就绪事件关联 L7-017；导航 ERR_ABORTED 除外 |

## 已 verified（Wave 2 收口）

| ID | 结论 |
|---|---|
| L7-003 | 新版 09 报告频点统一 800/900/950/1000/1050/1100/1200/1300 Hz，与矩阵 §6.1 一致；旧版文案归档。 |
| L7-004 | 新版按 Wien 解析标称报 994.7 / 1071.3 / 703.4 Hz；旧 733.2/753.6/819.1/416.4/630.7 作废，仅历史对照。 |
| L7-016 | lab.glb（29,928,404 B，与源文件字节一致）+ anchors.json（13 锚点）落盘核验通过。 |
| L7-018 | 原 TS2554 构造签名问题已修复；当前 build 阻断见 L7-019，非本条目回退。 |

## Wave 4 修复后重跑清单（见 CLOUD_VERIFY §4.8）

- [ ] 1. `npm ci`（根 + lab-next）安装成功。
- [ ] 2. `npm run check:analog` 五课全绿（L7-004）。
- [ ] 3. sim build + test **49+ 全 pass**（L7-001、L7-027）。
- [ ] 4. build-validate + validate-props：missing=0、extra-in-sim=0、components 无缺口或白名单（L7-009、L7-032）。
- [ ] 5. ui runner **42/42**（L7-028）。
- [ ] 6. `npm run build` **exit 0**，tsc 0 错误，dist 产出（L7-019）。
- [ ] 7. `run-e2e.mjs --server preview`：smoke **5/5**、chipFlow **12/12** 断言通过、uce **pass**、badResponses=0、404=0、pageErrors=0（L7-029、L7-031、L7-017、L7-026）。

## 归档（Wave 1/2 已完成）

- [x] sim/ui 本地基线跑通并落 `qa/walkthrough/`（Wave 2：sim 35/35、ui 36/36，已被云端 49/49、40/42 取代）。
- [x] 旧问题单逐条标注旧版基线 / 新版复验状态；新版新单连续编号入册至 L7-032。
- [x] 六张新场景渲染图核对：三张模电板书通过，fp_main 数电板书入 L7-024。
- [x] qa 侧 E2E 规格与矩阵 §5.1 C1–C8 映射；CHIP-01…12 + 五课 smoke + 02 UCE。
