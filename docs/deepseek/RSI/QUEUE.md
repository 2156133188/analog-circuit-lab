# RSI 待办队列（QUEUE）

> 状态：open / fixing（修复中，待云端复验）/ fixed-pending-cloud（已修待复验）/ pending-cloud（待云端复验）/ verified。归属 lane：1 sop · 2 sim · 3 app · 4 ui · 5 scene · 6 props。
> 口径见 `PLAYBOOK.md`；问题明细见 `docs/deepseek/qa/ISSUES.md`。
> Wave 6 收口：72 条 = P0×2 open / P0×1 fixing / P0×1 fixed-pending-cloud / P1×8 open / P1×14 fixing / P1×15 fixed-pending-cloud / P1×1 pending-cloud / P2×8 open / P2×6 fixing / P2×8 fixed-pending-cloud / P2×2 pending-cloud / P3×2 open / verified×4。
> 本地不跑构建/浏览器；修复项统一在 MainAgent 云端打包后复验，命令见 `docs/deepseek/qa/CLOUD_VERIFY.md` §4.8。

## P0 — 阻断独立完成 / 教学正确性硬伤（open）

| ID | 课程/模式 | 问题摘要 | 归属 lane | 状态 | 复验要点 |
|---|---|---|---|---|---|
| L7-001 | 08 / 引导·芯片 | 芯片缺抬起查看/旋转看丝印；插片只判方向不判对位/压紧；无真实电气后果；缺拔出/换芯片/空座完整流程 | 3 app · 6 props · 2 sim · 4 ui | open | 对照 e2e `chip-flow.e2e.spec.md` CHIP-01…12 全用例通过；插反/插偏/未压紧有反馈且可恢复；Esc 复位；sim 故障码已备（49/49），待 L7-029 打通真机复验 |
| L7-002 | 全课程 / 自由+引导 | 重启后导线、仪器档位、开关、芯片安装状态全部丢失，仅报告值持久化，无法续做 | 3 app | open | 刷新/重进后台面包状态（含芯片、跳线、仪器）可恢复；报告与台面包状态分别存版本；新版 save.ts 待复验覆盖范围 |
| L7-033 | 五课 / HUD 叠层 | timeline/hint 左侧重叠、`.lab-ui-root` 无底色、按钮区过窄换行；引导与芯片提示互相遮挡 | 4 ui（T5-8）· 3 app（T5-9）· 7 qa（T5-10） | fixing | layout 断言：区域不重叠/视口内/底色 alpha≥0.85 + backdrop blur/WCAG≥4.5/按钮不换行不溢出；云端 E2E layout 全过 |
| T5-APP-01 | 08 / 夹持并发 | clamp 异步双击并发重复挂夹/阶段切换 | 3 app | fixed-pending-cloud | busy 重入锁 try/finally；云端复验无重复挂夹/阶段错乱 |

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
| T5-SIM-04 | 08 / 积分微分 | 模型输出 1.7407/0.6916 Vpp 与 SOP 归档 0.0091/0.0692 不符；积分 RC 未按板标定（模型近似非 bug） | 1 sop · 4 ui · 2 sim | open（口径对齐中） | 评分方向门 >0.0005 Vpp；SOP 08 口径 Lane 1 更新、08.ts note Lane 4 更新；09 648Hz 仅披露不判分 |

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
| L7-034 | 新应用 / 3D 机位 | 初始机位大片浅灰墙、仪器被裁到底边；未按 HUD 剩余可视区取景 | 3 app（T5-9） | fixing | 完整工位入画；setViewOffset/lookAt；检查过曝；runner 不依赖相机数值 |
| L7-035 | 新应用 / 场景性能 | lab.glb 31.4MiB、swiftshader 首帧 ~60–80s；bmesh 合并后包体 +9.2% 反升 | 5 scene（T5-2）· 3 app | fixing | 保留实例化/贴图压缩/精简占位不降画质；记录真实首帧；包体趋势向下 |
| T5-APP-02 | 08 / 托盘拾取 | 操作中再点托盘芯片致旧模型孤儿化 | 3 app | fixed-pending-cloud | 非 inspect 阶段忽略托盘点击；云端复验无孤儿模型 |
| T5-APP-03 | 08 / 拔出 | eject 后芯片孤儿留在芯座 | 3 app | fixed-pending-cloud | 复位托盘原位；云端复验芯座清空、模型回托盘 |
| T5-APP-04 | 08 / 取消 | cancel 未持久化清空芯座、探针读陈旧 | 3 app | fixed-pending-cloud | upsert chipId:null/state:empty + 复位模型；云端复验无陈旧态 |
| T5-APP-05 | 场景 / 生命周期 | bus/keydown/pointer/wheel/resize 监听未退订，异步 GLB 完成后仍挂已销毁场景 | 3 app | fixed-pending-cloud | dispose 统一退订 + disposed 守卫；simTimer 清理；云端复验无销毁后回调 |
| T5-APP-07 | 场景 / 初始机位 | 首帧机位贴低/朝背板、工位被裁（合并 L7-034） | 3 app（T5-9） | fixed-pending-cloud | Box3 包围盒 setOverview 斜前上方 + HUD 剩余区 setViewOffset；云端复验完整工位入画 |
| T5-APP-08 | 场景 / 灯光曝光 | 灯光/曝光叠加过曝发白（合并 L7-034） | 3 app（T5-9） | fixed-pending-cloud | exposure 1.0/hemi 0.45/key 1.0/fill 0.25；云端复验无过曝 |
| T5-UI-01 | 05 / CMRR | 未分档误判尾电阻档 | 4 ui · 2 sim | fixed-pending-cloud | 尾电阻 30–40 dB(35.8)、恒流源 75–87 dB(81.4)；Ad/Ac rel 0.15；云端复验分档不误判 |
| T5-UI-02 | 02 / 增益阻抗 | gain/Ri/Ro 纯文本无数值判据；悬空 `in_` 键 | 4 ui · 2 sim | fixed-pending-cloud | gain rel 0.15(20.45)、Ri 7.48kΩ/Ro 2.37kΩ rel 0.20；移除悬空键；云端复验判据生效 |
| T5-UI-04 | 08 / 积分微分调零 | 未回填绝对参考；调零兜底偏松；微分标选学 | 4 ui · 2 sim · 1 sop | fixed-pending-cloud | 积分 text/方向门 >0.0005 Vpp；调零 <0.05 V(黄金 0.0111 仅 note)；微分不进必做表；关联 T5-SIM-04 |
| T5-UI-07 | 新应用 / 类型 | report-reader 索引签名错误（关闭 T5-SIM-05） | 4 ui | fixed-pending-cloud | inputmode 仅数值格写入；全仓 tsc --noEmit exit 0；云端 build 复验 |
| L7-038 | 1366×768 / 布局覆盖 | 小视口只测 01；按钮无宽度遥测；guide 滚动/读数卡截断未校验；首轮云端误用 context.setViewportSize 致上下文级联关闭 | 7 qa · 4 ui | fixed-pending-cloud | 1366×768 扩五课 layout-only；按钮遥测+nowrap；guide 滚到底；读数卡溢出校验；context.setViewportSize 改 page.setViewportSize + finally 复位 + 失败隔离；backdropFilter 必须 none；截图 60s/禁动画/隐光标；mock API 校验 PASS；「旋转 180° 重对齐」溢出风险待云端截图确认 |
| T5-SOP-03 | 02 / 增益阻抗 | RC/RL/Ri/Ro/|Av| 数值判据未校验 | 2 sim · 4 ui | fixing | 数值判据与黄金值对照通过 |
| T5-SOP-05 | 05 / 恒流源 | 尾电阻/恒流源分档 ref 误判 | 2 sim · 6 props | fixing | 分档 ref 正确，无 missing/extra |
| T5-SOP-07 | 08 / observe 文案 | 旧整数文案未同步黄金值 | 4 ui · 1 sop | fixing | observe 文案对齐黄金读数 |

### 已修（fixed-pending-cloud，待云端复验）

| ID | 课程/模式 | 问题摘要 | 归属 lane | 状态 | 复验要点 |
|---|---|---|---|---|---|
| L7-030 | 测试工程 / runner | run-e2e.mjs repoRoot 少一级；仓库内已改四级 | 7 qa | fixed-pending-cloud | E2E 正常取到仓库根与产物目录 |
| L7-031 | 新应用 / 首屏 | 控制台 1 条 404（疑似 favicon）；Lane 3 已在 index.html 加 `<link rel="icon" href="data:,">` 消除 | 3 app · 7 qa | fixed-pending-cloud | badResponses/404=0 |
| T5-SIM-01 | 新应用 / 02 仿真 | solve.ts 提前返回致无表笔时 nodeVoltages 为空、UCE 无法直读；已修：无表笔照常求解、初始化 {} | 2 sim | fixed-pending-cloud | node-voltages.test.ts 5 条随云端 sim 复跑通过；uceCheck 读数可直读 |
| L7-036 | 测试工程 / runner | pageErrors/requestFailed/badResponses 仅采集未并入 verdict；已自修全局兜底 | 7 qa | fixed-pending-cloud | 云端复跑 pageErrors/requestFailed/badResponses 全 0 |
| T5-APP-06 | 08 / 故障码 | 入座反馈码未对齐规范 | 3 app · 2 sim | fixed-pending-cloud | chip_reversed/chip_misaligned/chip_loose 双口径一致；云端复验与 sim 对齐 |
| T5-APP-09 | 场景 / 资源探测 | manifest 资源探测串行拖慢首帧 | 3 app | fixed-pending-cloud | Promise.all 并行 lab glb/anchors/trainer/docs；云端复验首帧/就绪耗时 |
| T5-UI-03 | 01 / 二极管判断 | 正向纯文本；VT1 浮置局限未披露 | 4 ui · 1 sop | fixed-pending-cloud | band 0.4–0.9 V(黄金 0.652)；浮置局限写入 observe/hint；云端复验 |
| T5-UI-05 | 09 / 反馈支路 | 反馈数值缺回填；F/闭环无判据；648Hz 披露 | 4 ui · 2 sim | fixed-pending-cloud | Ui 0.500/Uo 2.745/Uf 0.499/RF+RP 6kΩ/AuF 5.49 rel 0.15；F 0.167 误差 <0.001；闭环 Uo 8.660 rel 0.15；648Hz 仅披露 |
| T5-UI-06 | 报告 / 数值解析 | 不处理全角/尾随单位/科学计数 | 4 ui | fixed-pending-cloud | parseNumeric 宽松归一；scoring.test.ts 用例 45 回归；云端复验 |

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
| L7-037 | 02 / 引导文案 | Vc/Vb/Ve 与探针键 B/C/E 标签混用，措辞一致性 | 4 ui · 1 sop | open（措辞） | 对地电压标签与电极键统一；随 L7-027 复核 |
| T5-APP-11 | 场景 / 切课持久化 | enterCourse 不重置 chips 运行时 held；chipStates 全局共享 UQ，切课保留入座状态 | 3 app · 7 qa | open（待产品确认） | 保持现状持久化，known behavior；与 L7-002 持久化覆盖范围一并复核 |
| T5-APP-10 | 场景 / 订阅生命周期 | shell/uiController bus 订阅随单例生命周期无 dispose 退订，当前不重复触发 | 3 app | open（P3 观察） | 跟踪单例下是否累积订阅；必要时补统一 dispose |
| T5-UI-08 | 02 / 档位黄金 | RC/RL 四档逐档 |Av| 真值（10.25/13.93/8.31/6.84，rel 0.15）；Lane 4 已回填 `rc_gain` num 判据，`rc_in/rc_out` 仅披露 | 2 sim（已交）· 4 ui（已回填） | fixed-pending-cloud；sim.md §2.7.1；四档增益容差边界/错值/空值单测已覆盖；待云端 E2E 截图与评分回归复验 |
| T5-UI-09 | 09 / 静态六格 | `q-point` 谓词键 `q_B1/C1/E1/B2/C2/E2`；六格 VBE/不顶轨门已回填，绝对电压待 B2 实物标定、不设黄金 | 2 sim（已交）· 4 ui（已回填） | fixed-pending-cloud；sim.md §2.7.2；六格落门格（VBE∈[0.55,0.75]+不顶轨），不判对地绝对值；待云端复验 |
| T5-UI-10 | 08 / 调零键 | `nulling_vout` 草稿键不在报告表 | 4 ui | open（P3 观察） | 谓词走 `state.scope.ch1.dcV` 兜底（<0.05 V），跟踪 |
| T5-UI-11 | 02–09 / 框位对位 | 模型输入格与 SVG 填写区框位对位未逐课走查；本地已核对 09 静态/反馈六格键序对位 | 4 ui · 7 qa | pending-cloud（待云端 E2E） | 现有测试只校验 key 唯一/判据齐备/映射齐全；云端截图逐课核对框位错位/遮挡；`tn_phase_*` 八格 SVG 无独立框待走查确认 |
| T5-SOP-04 | 02/05/09 静态谓词 | 信号源关闭/接线/开关/芯片状态谓词；ctx 快照 `ctx.lab` 已由 Lane 3 暴露（psu/afg/leads/trainer/chip + sim 透传），Lane 4 已挂判据 | 3 app（ctx 已暴露）· 4 ui（已挂） | fixed-pending-cloud；字段路径见 CONTRACT §6.5.8 / app.md §8.5；端子对端绑定与 gen/meter 端点快照留 TODO 待 Lane 6；待云端复验 |

### 修复中（fixing，待云端复验）

| ID | 课程/模式 | 问题摘要 | 归属 lane | 状态 | 复验要点 |
|---|---|---|---|---|---|
| T5-SOP-01 | 01 fwd/rev | 正向/反向数值判据缺对照 | 4 ui · 2 sim | fixing | 数值判据与黄金值对照通过 |
| T5-SOP-02 | 01 VT1 浮置 | 浮置局限需在界面披露 | 4 ui | fixing | 局限说明可见 |
| T5-SOP-06 | 05 `_cur` 列 | 列未覆盖 | 2 sim | fixing | `_cur` 列覆盖无缺口 |
| T5-SOP-08 | 08 积分/调零/微分 | ref 未对齐 | 2 sim · 4 ui | fixing | ref 与黄金值对齐 |
| T5-SOP-09 | 09 闭环/反馈 | ref 与 648Hz 局限披露 | 2 sim · 4 ui | fixing | ref 对齐；局限披露可见 |
| T5-SOP-10 | 09 静态六点 | 待 B2 实测 | 2 sim · 1 sop | fixing | B2 三项维持待实测/待标定，不编造 |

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

## Wave 6 · Lane 6 props 收口（2026-12-22，L6-W6-1）

- [x] D 批 13 件 legacy 材质归一化（trainer 保留 meshopt 基线；psu 源 blend 未核同机型，未走 blend 重出）。
- [x] E 批散件 R/C/D/T 4 件 GLB 出包并入 `props.json.discrete`；`mountDiscrete`/`showDiscrete`/`hideDiscrete` 接入 SceneApp，默认隐藏，`__lab.app.showDiscrete(type)` 按需显示。
- [x] 回归脚本 `art/props/tools/validate_props_wave5.mjs`（D14+E4）PASS 18/18、FAIL 0、WARN 0；本地 tsc exit 0、ui 46/46、sim 65/65、props validate missing=0/extra=0。
- [ ] 遗留：散件 anchors 为空（INSERT_POINT/TIP_INSERT_POINT 定位标记未纳入导出），待对接补充；不新增 ISSUES 编号，随 discrete 消费链路落地后云端复验。
