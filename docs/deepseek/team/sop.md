# Lane 1 · SOP 进度文件（docs/deepseek/team/sop.md）

> 角色：Lane 1「流程标准总控（sop）」。分支：`deepseek/lab-rewrite`（未切分支、未 add/commit）。
> 本文件随做随更：做了什么 / 关键发现 / 跨 lane 需求 / 下一步 / 阻塞。

## 状态

- Wave 1 主干产出已落盘（六篇 SOP + 旧流程审计 + 验收矩阵）。
- Wave 2 第一批回填已完成：09 频率口径、08 黄金增益、05 差模/CMRR 参考值已写入 SOP 与矩阵；审计 F-01/E-06 补已修正说明。
- **Wave 3 轻量重启（2026-12-22）订正完成**：02 静态工作点口径由误写的「Vc 对地 6V/8.087V」全面订正为管压降 UCE 口径；芯片阶段名统一为 Lane 3 规范枚举；02 饱和/截止失真相位按共射反相实际方向写清。
- 当前待命：接云端复验结果与新 QA 问题单继续补充修正；本轮结论均为静态文档口径，未经云端仿真验收。
- 最后更新：2026-12-22。

## 一、做了什么（产出文件，绝对路径）

仓库根：`G:\C-Migrate\Documents\ChatGPT\建模\tmp\github-analog-circuit-lab`

1. `docs\deepseek\sop\00-总则.md` — 定位（真实大学实验课课前云端预习模拟，非游戏通关）、总原则、字段口径、通用仪器初始设置、安全/断电顺序、步骤编写骨架、芯片取放通用标准、课程交叉引用。
2. `docs\deepseek\sop\01-常用电子仪器.md` — 四频点信号测量、器件二极管档测量；端子表/接线图/仪器设置/分步操作/记录表填法/合格判定/参数表。
3. `docs\deepseek\sop\02-单级共射放大.md` — 静态工作点（Wave 3 订正：判据为 VCE=Vc−Ve∈[5.5,6.5]V、VBE∈[0.55,0.75]V；对地参考 Vc≈8.0–8.3/Vb≈2.4–2.5/Ve≈1.8–1.9 V）、电压增益、Rc/RL 对比、Ri/Ro、饱和/截止失真观察。
4. `docs\deepseek\sop\05-差分放大.md` — ±12V 双轨、差模/共模、尾电阻↔恒流源、CMRR。
5. `docs\deepseek\sop\08-运放线性应用.md` — µA741 DIP-8 引脚、五配置（反相/同相/加法/减法/积分，微分选学）、芯片查看/夹持/入座/压紧/拔出换芯片标准与错误恢复。
6. `docs\deepseek\sop\09-RC振荡.md` — 开环扫频、静态、闭环起振稳幅、阻容并入、负反馈测量；Wien 标称 f0=994.7 Hz（±5% 或 ±35 Hz），并入 R 1071.3 Hz / 并入 C 703.4 Hz；旧回归 733.2/753.6/819.1/416.4/630.7 Hz 作废仅历史对照。
7. `docs\deepseek\sop\AUDIT-codex-flows.md` — 旧版 guided/free/auto-demo 逐项审计：27 条问题（P0×3、P1×12、P2×12，编号 A/B/C/D/E/F/G），每条含文件+函数·行号、现状、问题、改法、影响课程、归属 lane；含 Top 10 速览与未决项。
8. `docs\deepseek\sop\ACCEPTANCE-matrix.md` — 五课 × 引导/自由/自动演示三模式分步验收清单；芯片交互验收 8 行；跨课负向用例矩阵（错接/量程错/未共地/未供电/插反/插偏/未压紧/带电改接/带电测量）；「真实操作与线下对应」检查项；QA 回填要求。

## 二、关键发现

1. **09 频率口径（P0，Wave 2 已定稿）**：Wien 标称 f0=1/(2π√(R1R2C1C2))≈**994.7 Hz**（±5% 或 ±35 Hz）；单只并 100kΩ → **1071.3 Hz**；单只并 0.01µF → **703.4 Hz**。旧内核瞬态检测缺陷产物 733.2/753.6/819.1/416.4/630.7 Hz 全部作废，仅历史对照，不作合格判据。
2. **08 芯片流程缺口（P0）**：旧 `chip-holder.js` 只有 parked/tool/chip/return/extract 状态，无"放大查看丝印/型号/缺口"阶段；入座即 `installed=true`，无插偏/未压紧状态与电气后果。需按契约 §6.5 补 inspect/clamp/align/seat/press/extract/swap 全流程。
3. **自由模式无校验闭环（P1）**：旧版自由模式复用引导器材，但无标准接法/量程/共地/供电判定与恢复提示；三模式必须共用同一套求解器谓词。
4. **Vpp/Vrms 口径不清（P1）**：01 四频点与 09 开环激励混用 Vpp/Vrms；面板与课程数据需明示单位，求解器统一按 `ampVpp` 存储。
5. **05 测量口径不完整（P1）**：尾电阻仅记对地电位，缺两端压差/尾电流；差模 B 端接地、共模 A-B 并接的拓扑未显式校验。
6. **09 扫频频点两套（P1）**：讲义 200/500/2000 与报告 800~1300 不一致，旧代码合并去重；需统一一张频点表。
7. **自动演示覆盖不足（P1）**：旧版仅 05 有教程演示；01/02/08/09 缺 auto-demo 序列、等待与恢复工作台规范。
8. **黄金参考值（Wave 2 已回填，Wave 3 订正 02 口径）**：08 反相 **−1.988** / 同相 **2.210** / 加法 **−2.976** / 减法 **−0.988**（±0.08）；05 差模 **1.2658 Vpp**、CMRR≈**81.2 dB**（恒流源档）；09 频率 **994.7/1071.3/703.4 Hz**。
9. **02 静态口径根因（Wave 3 查明）**：旧引导 `analog-course-guide.js` L28「万用表接 C—E 时应约为 6 V」指 **UCE=Vc−Ve≈6 V（5.5–6.5 V）**，不是 Vc 对地 6 V；早期 SOP 与 Wave 2 回填的「Vc 目标 6.0±0.5V / VC=8.087V 判未调好」均为误读产物，已删除。sim 实测 bias=0.5：Vc=8.096/Vb≈2.464/Ve≈1.803 → VCE≈6.293 V（合格）；bias≈0.24：Vc≈5.956/Ve≈2.792 → VCE≈3.16 V（饱和方向）。
10. **芯片阶段命名（Wave 3 统一）**：规范枚举 `tray / inspect / clamped / aligning / seated / misaligned / reversed / loose`；旧名 `inspecting`（≡inspect）、`inserting`（≡aligning）作为别名注明兼容读取。

## 三、跨 lane 需求（请各 lane 回填/确认）

### Lane 2（sim 求解器）
- 实现可复用判定谓词：标准接法、量程、共地、供电、输入拓扑（差模/共模）、芯片入座状态（入座/偏位/未压紧/拔空）、`oscillating`、故障码 `wrongWire/scaleWrong/earthMissing/noPower/reversedChip/hotPatch/hotChip/powerOnMeasure/topologyWrong`。
- 已回填黄金参考：08 增益 −1.988/2.210/−2.976/−0.988（±0.08）；05 差模 1.2658 Vpp、CMRR≈81.2 dB；09 频率 994.7/1071.3/703.4 Hz；02 静态按 UCE 口径：VCE∈[5.5,6.5]V、VBE∈[0.55,0.75]V（对地参考 Vc≈8.0–8.3/Vb≈2.4–2.5/Ve≈1.8–1.9 V）。请在黄金用例中按此对齐仿真模型，不要再以 Vc 对地 6V/8.087V 作判据。
- 待办：05 按实物 RB1/RB2 10k 重建基极直流偏置并回填静态目标值；08 核对积分复位开关与反馈电容对应；09 反馈系数公式核对反馈支路节点。
- 电阻/二极管档测量前校验回路与信号源关闭。

### Lane 3（app 交互状态）
- 三模式共用同一套判定与错误恢复提示；自由模式不逐步解锁但保留校验。
- 芯片状态机按契约 §6.5 `ChipPhase` 规范枚举：`tray → inspect → clamped → aligning → seated`，分离 `misaligned/reversed/loose`（旧名 `inspecting`/`inserting` 仅作别名兼容）；事件 `chip:inspect/clamp/unclamp/align/seat/press/extract/return/swap`；Esc 可取消复位；落座确认环、间隙/悬空提示。
- 自动演示：`AutoDemoStep` 序列（narration/apply/waitMs）、暂停/单步、结束恢复学生工作台与报告。
- 改接/拔插前的断电拦截与反馈。

### Lane 4（ui 课程数据/报告）
- 按五课 SOP 产出 GuideStep（id/title/instruction/why/observe/target/done/hint）与报告字段映射。
- 统一 09 扫频频点表；标注 08 必做五配置、微分选学；面板明示 Vpp/Vrms。
- 05 记录表补尾电阻压差/尾电流字段；08 补芯片查看分步。

### Lane 6（props 器材端口）
- 对齐 µA741 丝印/缺口/1 脚标记与 DIP-8 孔位；核对五课端子 ID、坐标、丝印与 `props.json`。
- 芯片丝印贴图/文字可读；器件查看模型（01 二极管/三极管）。

### Lane 7（qa 验收）
- 按 `ACCEPTANCE-matrix.md` 三模式 + 负向用例执行；回填实测读数/偏差；未通过项不记近似通过。

## 四、下一步

1. 接收 QA 问题单，逐条修订 SOP 与矩阵（Wave 2）。
2. 待 Lane 2 回填剩余项：05 基极偏置静态目标值、09 反馈支路节点、08 积分复位对应；回填后更新对应课参数表与合格区间。
3. 09 扫频讲义频点与报告频点待 Lane 4/课程方定稿后统一。
4. 补充 03/04/06/07/10 不在本轮五课范围；如后续纳入，按本套 SOP 骨架扩展。

## 五、阻塞（Blockers）

- **B1（契约对齐，已解除）**：已确认 `CONTRACT.md` §6.5 v0.2 存在，`ChipSpec/ChipPhase/ChipInstanceState` 字段定稿；SOP 与矩阵已按规范枚举对齐（`tray/inspect/clamped/aligning/seated/misaligned/reversed/loose`，旧名 inspecting/inserting 为别名）。
- **B2（部分回填，仍有依赖）**：已回填 08 黄金增益、05 差模/CMRR、09 频率参考值、02 UCE/VBE 静态口径；仍待 Lane 2 确认：05 实物偏置静态目标值、09 反馈支路节点口径、08 积分复位开关对应。
- **B3（09 频点口径待课程方确认）**：讲义频点与报告频点以哪套为准，需 Lane 4/课程方定稿后统一。

## 六、权限边界遵守记录

- 仅写 `docs\deepseek\sop\**` 与本文件 `docs\deepseek\team\sop.md`；未改产品代码/资产，未改旧目录。
- 未执行 git add/commit/push/reset/clean/checkout/切分支；未派生下级代理。
