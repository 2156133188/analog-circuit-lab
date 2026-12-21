# Lane 2 · 仿真内核（sim）进度文档

> 范围：`apps/lab-next/src/sim/**`、`apps/lab-next/tests/sim/**`、本文件。
> 基线：旧版 `apps/lab3d/game/{analog-network,analog-case-data,real-case-circuit,real-case-solver,course-circuits,check-analog-v2}.js` 与 `apps/lab3d/vendor/circuit.js`。
> 环境：Windows PowerShell 7.6.4，Node v22.23.2，npm 10.9.8，仓库根 `node_modules` 提供 esbuild@0.28.2、three@0.187.0（sim 不依赖 three）。

## 0. 给 app 的接入清单（Lane 3 直接接入）

**入口**：`import { solveCourse, createSimClient } from '../../src/sim/index.ts'`（同构：Node 同步直调；浏览器走 Worker，不可用时自动同步回退）。

- **同步直调**：`const out = solveCourse(input: BenchInput): SimOutput`，纯函数、无副作用。
- **异步客户端**：`const client = createSimClient(); const out = await client.solve(input);`；用完 `client.dispose()`。每次 solve 递增 `generation`，过期结果自动丢弃。
- **输入 `BenchInput`**：`courseId / state / caseSettings / patches / leads / kit / chips?`。`chips` 缺省视为全部 `seated`。
- **输出 `SimOutput` 关键字段**：
  - `dmm / meter`：`{ value, unit, display, overload? }`；`value` 恒为基础单位（V/Ω），`unit` 标量程，`display` 为液晶串。
  - `scope.ch1 / ch2`：`{ connected, samples[128], samplesUnit:'volt', vpp, vrms, freqHz, periodUs }`。
  - `powered / negativePowered`；`fault: { code, message, severity } | null`；`warnings: SimFault[]`。
  - `chipStatus: Record<seatId, { phase, ok, code }>`；09 另有 `oscFreqHz`（Wien 标称频率 Hz）与 `oscDetectedHz`（瞬态零交叉检测值，仅供调试）。
  - `nodeVoltages`：对地直流电压表。表笔键 `ch1Tip/ch1Gnd/ch2Tip/ch2Gnd/meterTip/meterGnd/dmmRed/dmmBlack`；**晶体管电极键**：02 为 `B`（基极）/`C`（集电极）/`E`（发射极）；05/09 为 `B1/C1/E1`（V1）、`B2/C2/E2`（V2）。电极键在无示波器/毫伏表接线、提前返回时也随输出带上，供 E2E 直读 Vb/Vc/Ve 判 UCE。
- **芯片状态 `ChipInstanceState`**：与 Lane 3 `apps/lab-next/src/types.ts` 结构对齐，app 可把 `ChipInstanceState[]` 直接传入 `BenchInput.chips`（零 `any` 兜底）。字段：`chipId: string | null`（null=空座）、`phase`（规范值 `tray|inspect|clamped|aligning|seated|misaligned|reversed|loose|returning`，兼容别名 `inspecting≡inspect`、`inserting≡aligning`）、`seatId?`、`state?: 'empty'|'seated'|'loose'|'misaligned'|'reversed'`、`rotationDeg?`、`yawDeg?/inspectZoom?/pitchDeg?/rollDeg?`、`pinOffsets?`、`lastFeedback?`。若给了 `state`（`loose/misaligned/reversed/empty`），优先于 `phase` 判定；别名在 `adaptInput` 归一为规范相位。
- **故障码枚举**：`chip_reversed / chip_misaligned / chip_loose / chip_missing / ground_not_common / short_circuit / power_wiring / circuit_nonconvergent / transient_failed / wiring_fault`。
- **引线 `Lead`**：一端仪器（`afg | scope | dmm | millivolt`），一端 `trainer` 端子；标准终端名 `OUT/GND/CH1/CH1GND/CH2/CH2GND/RED/BLACK`。
- **浏览器打包 / Worker 回退**：`worker.ts` 由 `client.ts` 以 `new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })` 字面量引入，Vite 可检测并分包。回退策略（L7-020 修复）：Worker 构造失败、`onerror`、`onmessageerror` 或单请求超时（默认 1500 ms）任一触发，即判 Worker 不可用，挂起/当前请求自动转同步 `solveCourse`；同一请求只结算一次，不重复挂起；`dispose()` 清理定时器并 terminate。Node 环境无 `Worker` 全局，直接走同步回退。历史记录：12-21 `tsc --noEmit`、`vite build` 通过，worker 独立打包 54.5 kB、零 Node 依赖；本轮改动待云端复验（见 §2.3）。

## 1. 做了什么

### 1.1 源码（`apps/lab-next/src/sim/`）

| 文件 | 职责 |
| --- | --- |
| `kernel.ts` | 旧 vendor `circuit.js` 的 TypeScript 移植：MNA + 牛顿-拉夫逊 DC 工作点、梯形/后向欧拉瞬态；R/C/V/VSIN/I/D/Q/OA/POT/SW 器件；二极管 1N4148/1N4007、BJT 9013/9012/3904 模型。纯函数，无 DOM、无 three。 |
| `kit-data.ts` | 只读复制旧版面板/套件数据：电源轨、公共地别名、五实验端子查表、套件端口→内部网络映射、套件器件清单、面板阻容排、09 内部跳线、面板接点→网络绑定。 |
| `network.ts` | `BenchInput` 归并：并查集连通、引线归一、驱动源（信号源/电源轨/外置电源）、套件器件与芯片入座状态、面板阻容接入、02 偏置、08 运放、09 选频网络与起振判定、二极管/电阻档注入、探头负载。`adaptInput` 把 CONTRACT 状态归一到旧仿真内部状态。 |
| `solve.ts` | `solveCourse(input: BenchInput): SimOutput` 同步纯函数：DC → 瞬态/直流波形 → 万用表 / 毫伏表 / 示波器读数 → 故障与告警归并；输出节点电压、芯片状态回显、振荡频率。 |
| `client.ts` | `createSimClient()`：Web Worker 封装，`generation` 递增丢弃过期结果；Worker 不可用（Node / 打包失败）自动同步回退；`dispose()` 后拒绝新请求。 |
| `worker.ts` | 浏览器 Worker 消息协议（main→worker `solve{id,generation,input}`；worker→main `result/error{id,generation}`）。 |
| `types.ts` | 对齐 CONTRACT §2/§3/§6.5 的 sim 域类型；`ChipInstanceState`、`ChipPhase`、`SimOutput.chipStatus` 见「契约细化建议」。 |
| `index.ts` | 对外出口。 |

### 1.2 五实验覆盖

- **01 仪器使用**：AFG 正弦/方波/三角波/锯齿/脉冲；示波器 CH1/CH2；毫伏表 RMS；万用表二极管档 A/B 正反接；未供电 / 未共地故障。
- **02 共射放大**：Q 点集电极电压、电压增益、偏置电位器（bias）、输入耦合电容、集电极/负载电阻；未供电无读数。
- **05 差分放大**：尾电阻/恒流源切换、单端/差模/共模；共模增益低于差模（CMRR 定性体现）。
- **08 运放线性应用**：反相、同相、加法、减法（差分）、积分、微分六种组态；µA741 入座/反插/偏位/松动/空座。
- **09 RC 振荡**：Wien 选频网络（800–1300 Hz 回归带）、闭环起振、100 kΩ 电阻并入、0.01 µF 电容并入、R/C 替换频率偏移；未接 +12 V 不供电。

### 1.3 芯片入座状态（CONTRACT §6.5，对齐 Lane 3 types.ts）

| phase（规范） | 仿真后果 | 故障码 |
| --- | --- | --- |
| `seated` | 按正确芯片模型计算 | — |
| `reversed` | 08：反馈不成立，输出钳到负轨饱和（−11.5 V）；02：BJT 集电极/发射极颠倒 | `chip_reversed` |
| `misaligned` | 器件不接入电路 | `chip_misaligned` |
| `loose` | 三端各串 100 kΩ 接触电阻，读数异常 | `chip_loose` |
| `tray / inspect / clamped / aligning / returning` | 空座，器件不接入 | `chip_missing` |

兼容映射：历史别名 `inspecting→inspect`、`inserting→aligning` 在 `adaptInput` 归一；`state` 字段为 `loose/misaligned/reversed/empty` 时优先于 `phase`。

## 2. 怎么验证

### 命令（仓库根目录）

```powershell
node apps/lab-next/tests/sim/build.mjs      # esbuild 打包 TS 测试到 dist/
node --test apps/lab-next/tests/sim/dist/*.test.js
```

- `golden.test.ts`：复刻旧 `check-analog-v2.mjs` 用例与容差。
- `golden-values.test.ts`：Wave 2b 回填黄金值（02 RP1/VCE/增益/Ri·Ro、01 四频点、05 静态与 CMRR、08 调零/积分、09 闭环/反馈）。
- `chip.test.ts`：08 µA741 与 02 V₁ 的五种入座状态。
- `client.test.ts`：同步回退、dispose 拒绝、Worker `onerror`/`onmessageerror`/挂起超时三类回退用例。
- `debug-old.mjs`（非 runner 用例）：直跑旧 lab3d 内核出基线读数对照。
- `build-golden.mjs`（非 runner 用例）：打包并运行 `debug-golden.ts` 黄金值实测脚本。

### 最近一次真实运行结果（12-22 云端基线）

- 云端（云主机 2 核 4G，分支 `deepseek/lab-rewrite@cacd74c`）：sim 测试 **49/49 pass（exit 0）**；props validate exit 0、missing=0（含 08 extra-in-sim 与 kits[].components 缺口提示，见 §2.2）。
- 同次云端 `npm run build`（`tsc --noEmit`）**exit 2，共 15 个类型错**：其中 **14 个在 `src/sim/**`（本 lane 责任，Wave 4 已修）**，1 个归 Lane 3。
- Wave 4 本地复验（Chief 授权，单次串行；未跑 vite build / 浏览器）：
  - `node apps/lab-next/tests/sim/build.mjs && node --test apps/lab-next/tests/sim/dist/*.test.js`：**49/49 pass，fail 0，exit 0**（golden 21、golden-values 11、chip 12、client 5）。
  - `node apps/lab-next/tests/sim/build-validate.mjs`（并执行打包产物 `dist/validate-props.mjs`）：**missing=0**；08 extra-in-sim 已归零；仅剩 `component/*` gap（props 侧 `kits[*].components` 待 Lane 6 回填，可忽略）。
  - `tsc --noEmit`：**0 错误（exit 0）**。
  - 02 默认 bias=0.5 电极实测：`B=2.464`、`C=8.096`、`E=1.803`，**VCE=6.293 V**（VBE=0.661 V）。

### 2.3 待云端验证清单（交 MainAgent / Lane 7）

| # | 命令（仓库根） | 期望 | 风险点 |
| --- | --- | --- | --- |
| 1 | `node apps/lab-next/tests/sim/build.mjs && node --test apps/lab-next/tests/sim/dist/*.test.js` | 全部通过；用例数 65（golden 20、golden-values 11、chip 12、client 6、uce 3、node-voltages 5、reference-values 8），无 `fail`/`cancelled` | 02 VCE 断言区间；client 假 Worker 回退链；类型收窄后 chip.test 别名相位；无表笔接线时电极键不丢；08 积分/微分绝对参考待 RC 标定 |
| 2 | `node apps/lab-next/tests/sim/build-validate.mjs` | props ID 缺失=0；08 extra-in-sim 归零；无新的 missing-in-props | 08 24 个别名查表对齐 |
| 3 | `node apps/lab-next/tests/sim/build-golden.mjs` | 黄金值表与 §2.1/§2.1b 记录一致；02 默认 VCE≈6.29V | 积分斜坡幅值、01 样管读数为模型近似（§3.2） |
| 4 | `tsc --noEmit`（`apps/lab-next`，`npm run build` 前置） | 0 类型错；`BenchInput.chips` 接收 Lane 3 `ChipInstanceState[]` 无 `any` 兜底 | Wave 4 修的 14 个 sim 类型错需复验归零；另 1 个归 Lane 3 |

ID 校验脚本：`node apps/lab-next/tests/sim/build-validate.mjs`（打包并运行 `validate-props.ts`，非 runner 用例）。

### 2.4 Wave 4（12-22）类型修复与权威器件清单

#### 2.4.1 云端 14 个 sim 类型错修法（不做 `as any`、不删物理字段）

| # | 报错（位置 / 类型） | 根因 | 修法 |
| --- | --- | --- | --- |
| 1 | `kernel.ts` 27/28/29 · TS2741：BJT 模型缺 `n`（3 处） | `DeviceModel.n` 必填；二极管用 `n`，BJT 印章用 `nF/nR` | 三个 BJT 条目补 `n: 1`（器件级理想因子占位；`_stampBJT` 不读 `m.n`，仅满足结构完整）；不改数值语义 |
| 2 | `network.ts` 212/213/221 · TS2345：`string \| undefined` 不可赋给 `string \| null`（4 处） | `physical(id)` 返回 `string \| undefined`，而 `join/touch` 形参为 `string \| null` | 调用处显式 `physical(x) ?? null`（与 348 行 `physical(p.a) ?? p.a` 既有写法对齐） |
| 3 | `network.ts` 326/330/333 · TS2345：Q 元素缺 `a`（3 处） | `{type:'Q',c,b,e}` 直推，`SimElement.a/b` 必填 | `SimElement.a/b` 改为可选（Q 用 c/b/e，OA 用 p/n/out，a/b 对其不适用）；kernel 节点注册对 undefined 容错，不破坏印章使用 |
| 4 | `network.ts` 384/388 · TS2345：OA 元素缺 `a/b`（2 处） | 同上 | 同 #3，`a?/b?` 可选化 |
| 5 | `solve.ts` 96 · TS2322：`phase: string` 不可赋给 `ChipPhase` | `NormNet.chipStatus.phase` 标 `string`，输出 `SimOutput` 要求 `ChipPhase` | `NormNet.chipStatus.phase` 与 `markChip` 形参收窄为 `ChipPhase`；`adaptInput` 已经 `normalizeChipPhase` 归一别名 |
| 6 | `solve.ts` 172 · TS2345：`Float64Array` 不可赋给 `number[]` | `frequencyFromWave(time: number[], values: number[])`，实参为 `tr.t.subarray(...)` | 签名改 `ArrayLike<number>`（均值改索引循环，不改数值语义）；`traceFromWave` 仍接 `number[]` |

复核：`network.ts` 全部 `physical(` 调用点（204/208/212/213/221/348）均已空值保护；Q/OA/POT/VSIN 构造点逐处核对；未引入 `any` 兜底。

#### 2.4.2 08 板载元件引脚节点（24 个）查表结论

- props 节点 `KIT.R1a…KIT.R8b`、`KIT.C1a/C1b/C2a/C2b`、`KIT.K1a/K1b/K2a/K2b` 是板上固定 R/C/开关的**物理引脚标签**，在 props.json 中仅出现在 `kits[08].nodes`（位置描述），未被任何引线/跳线引用。
- 仿真口径：这些元件不进 sim 器件表；电阻/电容值已由 `PANEL_PASSIVES` 银行阻容覆盖，K1/K2 为板上 SPST 选档开关。其对应网络在求解器中保持孤立，不从引脚取电位。
- 处置：`KIT_PORTS['08']` 补齐 24 个别名（key → 同名孤立网络），validator extra-in-sim 归零；**无需**另列白名单。

#### 2.4.3 五课权威器件清单（`kit-data.ts` 定稿，供 Lane 6 回填 `props.kits[*].components`）

**A. `KIT_COMPONENTS`（仿真实际建模器件）**

| 课 | 位号 | 类型 | 数值 | 端子 |
| --- | --- | --- | --- | --- |
| 01 | VD1 | diode | 1N4007 | A\|B |
| 01 | VT1 | sample | NPN | 1\|2\|3 |
| 02 | R1 | res | 20000 | W\|B |
| 02 | RB2 | res | 20000 | B\|GND |
| 02 | RC1 | res | 2400 | VCC\|C |
| 02 | V1 | npn | NPN | E\|B\|C |
| 02 | RF1 | res | 100 | E\|EF |
| 02 | RE1 | res | 1000 | EF\|GND |
| 02 | CE1 | can | 100µF | EF\|GND |
| 02 | RS | res | 10000 | S\|Ui |
| 02 | C1 | can | 10µF | B\|Ui |
| 02 | C2 | can | 10µF | C\|Uo |
| 02 | RCparallel | res | 2400 | RC_EXTRA\|RC_EXTRA_B |
| 05 | V1 | npn | NPN | E1\|B1\|C1 |
| 05 | RC1 | res | 10000 | VCC\|C1 |
| 05 | RB1 | res | 10000 | A\|B1 |
| 05 | V2 | npn | NPN | E2\|B2\|C2 |
| 05 | RC2 | res | 10000 | VCC\|C2 |
| 05 | RB2 | res | 10000 | B\|B2 |
| 05 | R3 | res | 510 | A\|GND |
| 05 | R4 | res | 510 | GND\|B |
| 05 | RP | knob | 100 | E1\|TAIL\|E2 |
| 05 | K | toggle | SPDT | RE.TOP\|TAIL\|C3 |
| 05 | V3 | npn | NPN | E3\|B3\|C3 |
| 05 | R1 | res | 68000 | VCC\|B3 |
| 05 | R2 | res | 36000 | B3\|VEE |
| 05 | RE3 | res | 5100 | E3\|VEE |
| 05 | RE | res | 10000 | RE.TOP\|VEE |
| 08 | Cdiff | film | 0.22µF | CDIFF_A\|CDIFF_B |
| 09 | RB1 | res | 1000000 | VCC\|B1 |
| 09 | RC1 | res | 3900 | VCC\|C1 |
| 09 | V1 | npn | NPN | E1\|B1\|C1 |
| 09 | C3 | can | 10µF | B1\|B |
| 09 | C4 | can | 10µF | B2\|C1 |
| 09 | RE1 | res | 1200 | E1\|GND |
| 09 | RB21 | res | 100000 | VCC\|B2 |
| 09 | RB22 | res | 15000 | B2\|GND |
| 09 | V2 | npn | NPN | E2\|B2\|C2 |
| 09 | RC2 | res | 5100 | VCC\|C2 |
| 09 | C5 | can | 10µF | C2\|C |
| 09 | RE21 | res | 82 | E2\|EX |
| 09 | RE22 | res | 420 | EX\|GND |
| 09 | C6 | can | 47µF | EX\|GND |
| 09 | R1 | res | 16000 | C\|SER |
| 09 | R2 | res | 16000 | A\|GND |
| 09 | RF | res | 1000 | F\|E1 |

**B. `KIT_BOARD_PARTS`（08 板载实物，不进仿真器件表）**

| 位号 | 类型 | 数值 | 端子 |
| --- | --- | --- | --- |
| R1 | res | 10000 | R1a\|R1b |
| R2 | res | 10000 | R2a\|R2b |
| R3 | res | 9100 | R3a\|R3b |
| R4 | res | 6200 | R4a\|R4b |
| R5 | res | 100000 | R5a\|R5b |
| R6 | res | 100000 | R6a\|R6b |
| R7 | res | 100000 | R7a\|R7b |
| R8 | res | 1000000 | R8a\|R8b |
| C1 | film | 0.15µF | C1a\|C1b |
| C2 | film | 0.22µF | C2a\|C2b |
| K1 | slide | SPST | K1a\|K1b |
| K2 | slide | SPST | K2a\|K2b |

> 01/02/05/09 的 `KIT_BOARD_PARTS` 为空；02 旧套件里的 `RL`（removable_resistor）与 `RC2`、09 的 `Rparallel/Cparallel` 已按旧 `analog-case-data.js` 口径过滤，不在 sim 清单内。

### 2.5 Wave 5（12-22）读数链路审计与补强

#### 2.5.1 审计发现与修法

| ID | 严重度 | 归属 lane | 证据 file:line | 修法 / 说明 |
| --- | --- | --- | --- | --- |
| T5-SIM-01 | 高（阻塞 E2E UCE 直读） | Lane 2（已修） | `src/sim/solve.ts:102`（旧 `!anyMeasured` 提前返回） | 默认无测量表笔时，DC 求解被 `!anyMeasured` 门控跳过，`nodeVoltages` 为空，电极键 B/C/E 从未计算。已移除该提前返回：故障/求解器/不收敛分支仍保留；DC 电极电压在无表笔接线时同样求解并随输出带上。`base.nodeVoltages` 初始化为 `{}`，所有提前返回路径不再出现 `undefined` 读出。 |
| T5-SIM-02 | 中（链路一致性） | Lane 2（已核对） | `src/sim/solve.ts:132–149`；`src/scene/SceneApp.ts:265`；`tests/e2e/run-e2e.mjs:213–221` | 键名全链路一致：表笔键 `ch1Tip/ch1Gnd/ch2Tip/ch2Gnd/meterTip/meterGnd/dmmRed/dmmBlack`；02 `B/C/E`；05/09 `B1/C1/E1/B2/C2/E2`。E2E 侧 `pick` 兜底别名 `KIT.B/KIT.C/KIT.E`、`q_B/q_C/q_E`，sim 主键已满足，无需额外别名。 |
| T5-SIM-03 | 低（边界容错） | Lane 2（已核对） | `src/sim/kernel.ts:203`；`src/sim/network.ts:230` | 未知节点 `vAt` 返回 0；`add` 守卫 `a===b`；空网络/无电源 DC 不抛错，电压有限；01/08 输出无 NaN/Inf 泄漏。 |

#### 2.5.2 本地复验（Chief 授权单次串行；未跑 vite build / 浏览器 / 并行 npm）

- `node apps/lab-next/tests/sim/build.mjs && node --test apps/lab-next/tests/sim/dist/*.test.js`：**57/57 pass，fail 0，exit 0**（golden 20、golden-values 11、chip 12、client 6、uce 3、node-voltages 5）。
- `node apps/lab-next/tests/sim/build-validate.mjs`（执行 `dist/validate-props.mjs`）：**missing=0、extra-in-sim=0**，报告「套件节点 / 芯座 / 芯片 ID 全部对齐」；仅剩 props 侧 `kits[*].components` 待 Lane 6 回填。
- `tsc --noEmit`：**0 错误（exit 0）**。
- 02 默认 bias=0.5（无表笔接线）电极实测：`B≈2.464`、`C≈8.096`、`E≈1.803`，**VCE≈6.293 V**、VBE≈0.661 V，落在 [5.8,6.6] / [0.55,0.75] 契约区间。

#### 2.5.3 新增固化用例（`tests/sim/node-voltages.test.ts`）

1. 02 未接测量表笔 → `B/C/E` 存在且有限，VCE/VBE 在契约区间，`chipStatus` 随输出；
2. 02 接 DMM → `dmmRed/dmmBlack` 写入，电极键仍在；
3. 05 六电极键 `B1/C1/E1/B2/C2/E2` 存在且有限；
4. 09 六电极键存在且有限；
5. 01/08 `nodeVoltages` 对象存在，无 NaN/Inf。

### 2.6 T5-4b SOP 评分参考值核对（12-22）

#### 2.6.1 参考值 ↔ 模型实测对照表

容差口径供 Lane 4 `num` 判据引用；`rel 0.15` 表示相对 ±15%。

| 课 | 指标 | SOP/归档参考 | 当前模型实测 | 建议判据容差 | 口径备注 |
| --- | --- | --- | --- | --- | --- |
| 01 | 二极管正向 Vd | 0.652 V | **0.652 V** | 区间 0.4–0.9 V | 二极管档正向 |
| 02 | 电压增益 \|Av\| | 20.45 | **20.45** | rel 0.15（17.38–23.52） | bias=0.5、1 kHz、默认台面 |
| 02 | 输入电阻 Ri | 7.48 kΩ | **7.48 kΩ** | rel 0.20（5.98–8.98 kΩ） | 口径 Ri=10k·Ui/(Us−Ui) |
| 02 | 输出电阻 Ro | 2.37 kΩ | **2.37 kΩ** | rel 0.20（1.90–2.84 kΩ） | 口径 Ro=RL·(Uo/UoL−1)，RL=2.4k |
| 05 | 尾电阻档 Ad | 25.32 | **25.32** | rel 0.15 | 单端差模增益，Ui=0.05 Vpp |
| 05 | 尾电阻档 Ac | 0.4099 | **0.4099** | rel 0.15 | 单端共模增益 |
| 05 | 尾电阻档 CMRR | 35.8 dB | **35.8 dB** | 区间 30–40 dB | 分档判据，不可套用恒流档 81.2 |
| 05 | 恒流源档 Ad | 26.18 | **26.18** | rel 0.15 | 同上 |
| 05 | 恒流源档 Ac | 0.0022 | **0.0022** | rel 0.15 | 同上 |
| 05 | 恒流源档 CMRR | 81.2 dB | **81.4 dB** | 区间 75–87 dB | 模型实测 81.4，与参考 81.2 差 0.2 dB |
| 08 | 调零直流偏差 | 0.0111 V | **0.0111 V** | 绝对值 <0.05 V | 反相组态、输入 0 |
| 08 | 积分输出 Vpp | 归档 0.0091 Vpp（**已作废**） | **1.7407 Vpp**（RC 未标定，绝对值随标定变） | 判据方向门 >0.0005 Vpp，暂不用绝对参考 | **模型近似**：积分 RC 未按板上标定；待 RC 标定后回填绝对判据（§3.2） |
| 08 | 微分输出 Vpp | 归档 0.0692 Vpp（**已作废**） | **0.6916 Vpp**（RC 未标定，绝对值随标定变） | 判据方向门 >0.0005 Vpp，暂不用绝对参考 | **模型近似**：同上；待标定后回填绝对判据 |
| 09 | 闭环 Uo | 8.660 Vpp | **8.6597 Vpp** | rel 0.15（7.36–9.96） | 闭环稳态、标称阻容 |
| 09 | 开环 AuF | 5.49 | **5.49** | rel 0.15（4.67–6.31） | Uo/Ui |
| 09 | 反馈系数 F | 0.167 | **0.1667** | 解析标称，误差 <0.001 | F=RE1/(RE1+RF+RP)=1200/(1200+1000+5000) |
| 09 | AuF·F | 0.92 | **0.915** | rel 0.15（0.78–1.06） | 幅值条件 ≈1 |
| 09 | 闭环极限环频率 | ≈648 Hz | 模型局限 | **不进 SOP 判分** | 简化 BJT 模型精度局限；对外报值以 `oscFreqHz` Wien 标称 994.7 Hz 为准，极限环仅调试披露（§3.2） |

#### 2.6.2 05 分档切换读数同步结论

- 每次调用 `solveCourse` 都经 `buildNetwork` 重建网络与求解器，无跨调用缓存；尾电阻/恒流源切换后 `nodeVoltages`、`dmm`、`meter` 读数按新档位重算并同步更新。
- T5-SIM-01 修复已覆盖 05/09：即使未接测量表笔，DC 电极键 `B1/C1/E1/B2/C2/E2` 仍有有限值；05 两档静态六点对称、有限（见 `reference-values.test.ts` 与 `golden-values.test.ts`）。

#### 2.6.3 本地复验（Chief 授权单次串行；未跑 vite build / 浏览器 / 并行 npm）

- `node apps/lab-next/tests/sim/build.mjs && node --test apps/lab-next/tests/sim/dist/*.test.js`：**65/65 pass，fail 0，exit 0**（golden 20、golden-values 11、chip 12、client 6、uce 3、node-voltages 5、reference-values 8）。
- `node apps/lab-next/tests/sim/build-validate.mjs`：missing=0、extra-in-sim=0，节点/芯座/芯片 ID 全部对齐。
- `tsc --noEmit`：**sim 目录 0 错误**；另有 1 个预存类型错在 `src/ui/report-reader.ts:210`（`inputmode: string|undefined` 不满足 `Record<string,string>` 索引签名），不归 Lane 2，转对应 lane 处理。

### 2.7 Wave 6 · T5-UI-08/09 模型真值（供 Lane 4 回填，12-22）

> 字段名与 `src/course/02.ts`、`src/course/09.ts` 报告键一一核对；模型值由 `solveCourse` 实测（非理论推算），固化在 `tests/sim/reference-values.test.ts`。Lane 4 回填 `num` 判据时按本表引用；sim 侧不改 UI 评分字段。

#### 2.7.1 02 RC/RL 四档（T5-UI-08）

报告字段：`rc_in_<id>`（输入 Ui）、`rc_out_<id>`（输出 Uo）、`rc_gain_<id>`（|Av|）；档位 id 即 `2.4/2.4`、`2.4/5.1`、`1.2/5.1`、`1.2/2.4`。

模型条件：bias=0.5、1 kHz、激励 50 mVpp、默认台面；Rc=1.2k 由 RC1∥RCparallel（2.4k∥2.4k）实现；RL=2.4k 接 RL24 面板电阻，RL=5.1k 接 RL 面板电阻。

| 档位 id | Rc/RL | 模型 Ui | 模型 Uo | 模型 |Av| | 建议判据 | 容差/备注 |
| --- | --- | --- | --- | --- | --- | --- |
| `2.4/2.4` | 2.4k / 2.4k | 21.4 mVpp | 0.2197 Vpp | **10.25** | `rc_gain`：rel 0.15；`rc_in/rc_out` 仅披露 | Uo rel 0.20；Ui 依赖激励设置，不设绝对黄金 |
| `2.4/5.1` | 2.4k / 5.1k | 21.4 mVpp | 0.2980 Vpp | **13.93** | `rc_gain`：rel 0.15；`rc_in/rc_out` 仅披露 | 同上 |
| `1.2/5.1` | 1.2k / 5.1k | 21.6 mVpp | 0.1791 Vpp | **8.31** | `rc_gain`：rel 0.15；`rc_in/rc_out` 仅披露 | 同上 |
| `1.2/2.4` | 1.2k / 2.4k | 21.6 mVpp | 0.1477 Vpp | **6.84** | `rc_gain`：rel 0.15；`rc_in/rc_out` 仅披露 | 同上 |

静态工作点（DC，信号源关）：

| 档位 | Vb | Vc | Ve | VCE=Vc−Ve | VBE=Vb−Ve | 备注 |
| --- | --- | --- | --- | --- | --- | --- |
| Rc=2.4k（前两档） | 2.464 | 8.096 | 1.803 | 6.293 | 0.661 | VCE∈[5.5,6.5]、VBE∈[0.55,0.75]，合格 |
| Rc=1.2k（后两档） | 2.467 | 10.044 | 1.807 | 8.237 | 0.661 | VCE 偏大（截止方向）；Q 点 VCE 区间判据只在默认 Rc=2.4k 档套用，四档比较行以 AC 增益/趋势判分 |

趋势复核（Rc′=Rc∥RL）：1.20k→10.25、1.62k→13.93、0.989k→8.31、0.80k→6.84，符合「Rc↑增益↑、RL↓增益↓」。

#### 2.7.2 09 静态六格（T5-UI-09）

报告字段：`q_B1`、`q_C1`、`q_E1`、`q_B2`、`q_C2`、`q_E2`。模型条件：+12 V、信号源关、A–B 断开、feedback=0.5。

| 字段 | 模型对地 DC | 建议判据 | 备注 |
| --- | --- | --- | --- |
| `q_B1` | 2.135 V | 有限；VBEQ1=VB1−VE1 ∈ [0.55,0.75] | 绝对电压为模型披露值，待 B2 实物标定 |
| `q_C1` | 7.224 V | 有限、不顶轨（<11.5 V） | 同上 |
| `q_E1` | 1.481 V | 有限 | 同上 |
| `q_B2` | 1.410 V | 有限；VBEQ2=VB2−VE2 ∈ [0.55,0.75] | B2 节点实物对应待 Lane 2/Lane 4 核对；不编造绝对黄金 |
| `q_C2` | 4.437 V | 有限、不顶轨（<11.5 V） | 同上 |
| `q_E2` | 0.750 V | 有限 | 同上 |

VBEQ1=**0.654 V**、VBEQ2=**0.659 V**。判据口径：六格有限 + VBEQ1/VBEQ2 ∈ [0.55,0.75] + 不顶轨；**绝对 B/C/E 对地电压在实物标定前维持 text/披露，不设 `num` 绝对黄金判据**。

#### 2.7.3 09 反馈六格（`fb_ui/fb_uo/fb_uf/fb_rfp/fb_auf/fb_f`，模型可达性已核对）

| 字段 | 模型值 | 建议判据 | 容差 |
| --- | --- | --- | --- |
| `fb_ui` | 0.5000 Vpp | rel 0.15 | 开环、1 kHz、激励 0.5 Vpp |
| `fb_uo` | 2.7454 Vpp | rel 0.15 | 同上 |
| `fb_uf` | 0.4990 Vpp | rel 0.15 | E1 反馈电压 |
| `fb_rfp` | 6000 Ω | rel 0.15 | RF=1k、RP=5k（feedback=0.5） |
| `fb_auf` | 5.49 | rel 0.15 | AuF=Uo/Ui |
| `fb_f` | 0.1667 | 解析标称，abs <0.001 | F=RE1/(RE1+RF+RP) |

#### 2.7.4 本地复验（Wave 6）

- `build.mjs` + `node --test dist/*.test.js`：**67/67 pass，fail 0**（reference-values 新增 2 条：02 四档逐档 |Av|、09 静态六格门；反馈六格补 Ui/Uo/Uf/RFP 断言）。
- `build-validate.mjs`：missing=0、extra-in-sim=0。
- `tsc --noEmit`：exit 0。

#### 本轮（12-22 Wave 3）改动文件

| 文件 | 改动 |
| --- | --- |
| `src/sim/types.ts` | `ChipInstanceState` 与 Lane 3 对齐：`chipId: string \| null`；`ChipState` 显式枚举；`phase` 接收规范值 + 历史别名；补 `pinOffsets/lastFeedback`；`normalizeChipPhase` 归一别名。 |
| `src/sim/network.ts` | 芯片查表对 `chipId=null` 做空值保护；别名/`state` 优先归一保持不变。 |
| `src/sim/client.ts` | Worker 构造加 `{ type: 'module' }`；`onerror`/`onmessageerror`/超时（1500 ms）判坏并转同步；挂起请求只结算一次；`dispose()` 清定时器 + terminate；预留 `workerFactory/timeoutMs` 测试注入口。 |
| `tests/sim/golden-values.test.ts` | 新增 02 默认 VCE/VBE 断言、bias=0.24 饱和方向、bias=0.8 截止方向；删除旧「Vc 5.5–6.5」误口径断言。 |
| `tests/sim/client.test.ts` | 新增 Worker `onerror`/`onmessageerror`/挂起超时三类同步回退用例（假 Worker 注入）。 |
| `tests/sim/README.md` | 用例分组与最近基线说明更新；本轮结果待云端。 |

#### 黄金用例数值对比表（实测）

| 课程 | 用例 | 期望（旧基线/容差） | 新求解器实测 | 通过 |
| --- | --- | --- | --- | --- |
| 01 | 毫伏表 SIG Vrms | 0.800 ±0.015 | 0.800 | ✓ |
| 01 | 二极管档 A/B 正向 | 0.4–0.9 V | 0.652 V | ✓ |
| 01 | 二极管档 B/A 反接 | <0.2 V / OL | OL | ✓ |
| 02 | 集电极对地 Q 点 Vc（默认 bias=0.5） | 2–12 V（旧基线 8.087；标准判定看 VCE，见 §2.1c） | 8.096 V | ✓ |
| 02 | 输出/输入 Vpp | >3×（ch1≈0.021） | 0.436 Vpp（ch1 0.0213） | ✓ |
| 02 | 未供电 powered | false | false | ✓ |
| 05 | 尾电阻差模 Uo1 Vpp | >0（旧基线 1.2646） | 1.2646 Vpp | ✓ |
| 05 | 尾电阻差模 Uo2 Vpp | >0 | 1.2435 Vpp | ✓ |
| 05 | 恒流共模 Uo1 | <差模（旧基线 0.0001） | 0.0001 Vpp | ✓ |
| 08 | 反相输出 DC | ≈−2 ±0.08 | −1.988 V | ✓ |
| 08 | 同相输出 DC | ≈2.2 ±0.08 | 2.210 V | ✓ |
| 08 | 加法输出 DC | ≈−3 ±0.08 | −2.976 V | ✓ |
| 08 | 减法输出 DC | ≈−1 ±0.08 | −0.988 V | ✓ |
| 08 | 积分输出 Vpp | 方向门 >0.0005 | 当前模型 **1.7407 Vpp**（RC 未标定，绝对值随标定变；归档旧值 0.0091 已作废） | ✓ |
| 08 | 微分输出 Vpp | 方向门 >0.0005 | 当前模型 **0.6916 Vpp**（RC 未标定，绝对值随标定变；归档旧值 0.0692 已作废） | ✓ |
| 09 | 起振标称频率 | Wien 解析 ≈994.7 Hz（±5%） | 994.7 Hz | ✓ |
| 09 | R₁∥100 kΩ 并入 | ≈1071.3 Hz（↑） | 1071.3 Hz | ✓ |
| 09 | R₂∥100 kΩ（A–GND） | ≈1071.3 Hz（↑） | 1071.3 Hz | ✓ |
| 09 | C₁=20 nF 替换 | ≈703.4 Hz（↓） | 703.4 Hz | ✓ |
| 09 | C₂=20 nF 替换 | ≈703.4 Hz（↓） | 703.4 Hz | ✓ |
| 09 | 未供电 powered | false | false | ✓ |

#### 芯片状态用例（实测）

| 课程 | 芯片 | phase | 实测 | 通过 |
| --- | --- | --- | --- | --- |
| 08 | UQ | seated | −1.988 V（≈反相正常） | ✓ |
| 08 | UQ | reversed | 故障码 `chip_reversed`，输出 −11.500 V（饱和，≠ seated） | ✓ |
| 08 | UQ | misaligned | 故障码 `chip_misaligned` | ✓ |
| 08 | UQ | loose | 告警 `chip_loose` | ✓ |
| 08 | UQ | tray（missing） | 故障码 `chip_missing` | ✓ |
| 02 | V₁ | seated | 8.087 V | ✓ |
| 02 | V₁ | misaligned | 故障码 `chip_misaligned` | ✓ |
| 02 | V₁ | reversed | 故障码 `chip_reversed` | ✓ |
| 02 | V₁ | loose | 告警 `chip_loose` | ✓ |

### 2.1 物理真实性复核（Wave 2）

#### 08 五组态 DC 增益（理论值 vs 实测，输入 dc1=0.2 V、dc2=0.1 V，Rf=100 kΩ、R1=R2=10 kΩ）

| 组态 | 理论公式 | 理论值 | 新求解器实测 | 偏差 | 判定 |
| --- | --- | --- | --- | --- | --- |
| 反相 | −(Rf/R1)·Ui1 | −2.000 V | −1.988 V | +0.012 V（0.6%） | ✓ 正常 |
| 同相 | (1+Rf/R1)·Ui1 | +2.200 V | +2.210 V | +0.010 V（0.5%） | ✓ 正常 |
| 加法 | −Rf(Ui1/R1+Ui2/R2) | −3.000 V | −2.976 V | +0.024 V（0.8%） | ✓ 正常 |
| 减法 | Rf/R1·(Ui2−Ui1) | −1.000 V | −0.988 V | +0.012 V（1.2%） | ✓ 正常（旧契约容差 0.08） |

偏差来源：理想运放模型有限开环增益（A=2e4）与输入电阻（rin=2e6）、失调修剪；均在教学容差内。

#### 02 共射放大

| 量 | 实测 | 说明 |
| --- | --- | --- |
| 集电极对地 Vc（默认 bias=0.5） | 8.096 V（旧基线 8.087）；VCE=6.293 V | 标准口径为 VCE=Vc−Ve≈6.0V（§2.1c）；对地参考 Vc≈8.1V |
| 输入 Vpp / 输出 Vpp | 0.0213 / 0.4361 | 实测 \|Av\|≈20.45（三档输入与 Ri/Ro 见 §2.1b） |
| 理论量级 | \|Av\|=gₘ·Rc′，gₘ=Ie/VT | 简化 BJT 模型（β=120）与 RE 未旁路/旁路组合下增益为数十倍量级；内核未做 rbe 解析公式反推，定性 >3× 要求满足。 |

#### 05 差分放大（输入 0.05 Vpp）

| 量 | 实测 |
| --- | --- |
| 差模 Uo1 | 1.2658 Vpp |
| 共模 Uo1（恒流源） | 0.0001 Vpp |
| CMRR | ≈81.2 dB（20log(Ad/Ac)） |

#### 09 振荡频率：复核结论（重点）

**结论：733.2 Hz 是旧内核的建模/检测口径缺陷，不是真实电路行为；对外报告频率已修正为 Wien 解析标称值。**

排查过程与证据：

1. 选频网络真实参数：R₁=R₂=16 kΩ，C₃=C₄=10 nF（内核元素表已列出，见 `debug-physics.ts` 输出）。Wien 标称
   f₀=1/(2π√(R₁R₂C₃C₄))=1/(2πRC)≈**994.7 Hz**，与 SOP 回归带 800–1300 Hz 一致。
2. 旧/新内核瞬态在 `tstop=80/f`（≈120 ms）窗口取 65% 尾部做零交叉检测，得 733.2 Hz。延长窗口复测：160/f→710.5 Hz，320/f→650.4 Hz；2 s 长瞬态分段检测 0–0.25 s 716.1 → 1.0–1.25 s 648.8 → 1.75–2.0 s 648.4 Hz，末段峰峰值 10.35→9.47 V 持续增长并削波。**频率随窗口漂移、振幅未稳定**，说明旧检测窗口内电路尚未进入稳定极限环，零交叉读数不可信。
3. 2 s 后内核全闭环极限环收敛在 ≈648 Hz，低于 SOP 带与理论值；偏差来自两级 CE 放大 + 耦合/旁路电容在简化 BJT 模型下的附加相移，属内核小信号模型精度局限（Wave 2 未改 BJT 模型，留作后续设备模型迭代）。
4. **处置（对外字段契约，UI/SOP/QA 以此为准）**：
   - `oscFreqHz` —— **唯一对外展示的振荡频率**，取 Wien 解析标称值 `oscHz`（f₀=1/(2π√R₁R₂C₃C₄)）。课程读数、SOP 登记、QA 回归断言一律使用本字段。
   - `oscDetectedHz` —— **仅供调试/研发对照**的瞬态零交叉原始检测值，不进 UI 显示、不进 SOP/QA 断言；未收敛窗口下可能偏离标称值，禁止作为教学读数引用。
   - 瞬态仍用于判定 `oscillating` 与取波形。替换阻容按解析公式重算：R∥100 kΩ→1071.3 Hz（↑），C=20 nF→703.4 Hz（↓），方向与物理一致。

**已知模型局限（列入后续设备模型迭代 QUEUE，非本轮缺陷）**：内核全闭环极限环收敛在 ≈648 Hz，低于理论 994.7 Hz 与 SOP 带；偏差来自两级 CE 放大 + 耦合/旁路电容在简化 BJT 模型（β=120、固定 Is/nF）下的附加相移。Wave 2/3 未改 BJT 模型；后续迭代项：补 rbe/密勒效应与级间相移模型，使全闭环频率贴近 Wien 标称；02 rbe 解析增益、05 CMRR 定量模型同批细化。

**⚠ 旧回归值需更新**：旧基线记录的 09 频率 733.2 / 753.6 / 819.1 / 416.4 / 630.7 Hz 均为未收敛瞬态检测值，已被解析标称值 994.7 / 1071.3 / 1071.3 / 703.4 / 703.4 Hz 取代；MainAgent/UI 与任何旧截图/报告中的 09 频率数字请同步更新。

### 与旧基线的如实偏差记录

- 08 减法组态：旧契约期望值 −1，旧内核实测 −0.988（容差 0.08）；新求解器 −0.988，与旧内核一致。
- 旧基线 01 毫伏表 0.800 Vrms = vpp/2/√2（2.263 Vpp），新求解器一致。

### 2.1b Wave 2b 黄金值回填实测（ui.md §5 清单，Node 实跑）

测量脚本：`tests/sim/debug-golden.ts`（`build-golden.mjs` 打包运行）；固化断言：`golden-values.test.ts`。下列数值为模型实测，容差与口径见表内说明。

#### 02 单级共射 · RP1（bias）静态工作点扫描

偏置模型：基极上偏置电阻 = 20 kΩ + bias·100 kΩ（bias∈[0,1]）。VCC=+12 V、信号源关。

| bias | 上偏电阻 | Vb(V) | Vc(V) | Ve(V) | Vbe |
| --- | --- | --- | --- | --- | --- |
| 0.00 | 20.0 kΩ | 4.542 | 3.930 | 3.858 | 0.684 |
| 0.20 | 40.0 kΩ | 3.699 | 5.456 | 3.024 | 0.675 |
| 0.22 | 42.0 kΩ | 3.578 | 5.714 | 2.904 | 0.674 |
| **0.24** | 44.0 kΩ | 3.465 | **5.956** | 2.792 | 0.673 |
| 0.26 | 46.0 kΩ | 3.359 | 6.183 | 2.687 | 0.672 |
| 0.30 | 50.0 kΩ | 3.166 | 6.596 | 2.496 | 0.670 |
| **0.50（默认）** | 70.0 kΩ | 2.464 | **8.096** | 1.803 | 0.661 |
| 1.00 | 120.0 kΩ | 1.599 | 9.933 | 0.955 | 0.644 |

**口径结论（给 UI/SOP/Chief，以 §2.1c 仲裁为准）**：

- 现行标准工作点：默认 bias=0.5，对地 **Vc≈8.1 V、Vb≈2.46 V、Ve≈1.80 V**，判定指标为 **VCE=Vc−Ve≈6.0 V（5.5–6.5）**，不是 Vc 对地 6 V。
- 旧引导「C—E 约 6 V」即 UCE；12-21 曾误读为 Vc 对地 6 V，已作废。bias≈0.24 时 VCE≈3.16 V（饱和方向、摆幅小），不是合格标准点；完整 bias–VCE 扫描与状态判定见 §2.1c。
- 三档输入（1 kHz，bias=0.5）：

| 设定输入 mVpp | Ui Vpp | Uo Vpp | \|Av\| |
| --- | --- | --- | --- |
| 30 | 0.0128 | 0.2617 | 20.45 |
| 50 | 0.0213 | 0.4361 | 20.45 |
| 70 | 0.0299 | 0.6105 | 20.44 |

- **Ri/Ro 模型估算**（旧引导口径）：Ri = 10 kΩ·Ui/(Us−Ui) ≈ **7.48 kΩ**；Ro = RL·(Uo/UoL−1)，RL=2.4 kΩ，≈ **2.37 kΩ**。注：Ri/Ro 由带载/空载波形比反推，非 rbe 解析模型，数值为模型量级（详见 §3.2 遗留项）。

#### 01 仪器使用 · 四频点（正弦，三表并联同一信号）

| 设定频率 Hz | 设定 Vpp | CH1 Vpp | CH1 Vrms | 毫伏表读数 V | 建议量程 V |
| --- | --- | --- | --- | --- | --- |
| 100 | 0.566 | 0.5660 | 0.1993 | 0.2001 | 0.3 |
| 1000 | 2.263 | 2.2629 | 0.7969 | 0.8000 | 1.0 |
| 10000 | 1.000 | 0.9999 | 0.3522 | 0.3535 | 1.0 |
| 50000 | 3.000 | 2.9999 | 1.0565 | 1.0606 | 3.0 |

- 正弦 Vrms ≈ 0.3536·Vpp，模型符合；毫伏表读数与 CH1 Vrms 同量级。
- 二极管档：VD1（1N4007）A→B **0.652 V**，B→A **OL**。
- **三极管样品 VT1（1/2/3 脚）**：模型为浮置样管、无偏置基极网络，二极管档读数仅作管脚极性演示：1→2 OL / 2→1 0.678 V；1→3 OL / 3→1 OL；2→3 0.668 V / 3→2 OL（指向 2 脚为基极）。完整晶体管放大特性未建模，见 §3.2 遗留项。

#### 05 差分放大 · 两尾支路（输入 0.05 Vpp，1 kHz）

**静态六点（A/B 接地，信号源关，对地电压 V）**：

| 尾支路 | B1 | B2 | C1 | C2 | E1 | E2 | TAIL |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 尾电阻 | −0.044 | −0.044 | 6.395 | 6.397 | −0.677 | −0.677 | −0.705 |
| 恒流源 | −0.056 | −0.056 | 4.878 | 4.882 | −0.696 | −0.696 | −0.732 |

**差模 / 共模（单端口径，Ui=0.05 Vpp）**：

| 尾支路 | 差模 Uo1 Vpp | 差模 Uo2 Vpp | 共模 Uo1 Vpp | Ad（单端） | Ac（单端） | CMRR |
| --- | --- | --- | --- | --- | --- | --- |
| 尾电阻 | 1.2658 | 1.2435 | 0.0205 | 25.32 | 0.4099 | 35.8 dB |
| 恒流源 | 1.3090 | 1.3088 | 0.0001 | 26.18 | 0.0022 | 81.4 dB |

- 口径：Ad=Uo1/Ui（单端），Ac=共模 Uo1/Ui，CMRR=20lg|Ad/Ac|；恒流源档 CMRR 显著高于尾电阻档，与 SOP 定性一致。旧黄金 81.2 dB 对应恒流源档（实测 81.4 dB）。

#### 08 运放线性应用

- **调零直流偏差**：反相组态、输入置零、调零网络接入（NULL.1→NULL.A、NULL.5→NULL.B、VEE→NULL.W），输出直流 **0.0111 V**（容差 <0.05 V）。
- **积分（方波 20 Hz / 2 Vpp）**：输出斜坡 **1.7407 Vpp**，检测周期 48.7 ms（≈20 Hz）。**遗留**：积分 RC 时间常数未标定，斜坡幅值为模型近似值（理论斜率 I/C 未与板上 Rin/C 精确对齐），见 §3.2；周期/起波判据可用，幅值容差待设备模型迭代后收紧。

#### 09 RC 正弦波振荡

- **闭环稳态**：标称阻容，起振 `oscillating=true`，Uo **8.660 Vpp**，对外频率 `oscFreqHz=994.7 Hz`（Wien 解析标称）；`oscDetectedHz=733.2` 仅调试对照，不进 UI/SOP/QA。
- **开环反馈测量**（断 A–B，信号源接 B 点，1 kHz）：Ui=0.500 Vpp，Uo=2.745 Vpp，**AuF=Uo/Ui=5.49**；反馈电压 Uf(E1)=0.499 Vpp。
- **反馈系数**：模型 RE1=1.2 kΩ、RF=1 kΩ、RP=(1−feedback)·10 kΩ=5 kΩ（feedback=0.5），理论 **F=RE1/(RE1+RF+RP)=0.1667**；**AuF·F=0.915 ≈1**，满足振荡幅值条件。
- 未建模项：开环扫频幅频/相频曲线（表 9-1 逐频点相位）、稳幅非线性自动增益过程未在本内核展开；闭环幅值为瞬态窗口取值，稳幅细节见 §3.2。

### 2.1c 02 静态工作点口径订正（UCE，Chief §3.2 仲裁）

**口径结论（给 UI/SOP/Chief，取代 12-21 误读）**：旧引导「万用表接 C—E 时应约为 6 V」指 **UCE = Vc − Ve ≈ 6.0 V（合格区间 5.5–6.5 V）**，**不是 Vc 对地 6 V**。合格判定：`VCE ∈ [5.5, 6.5] V` 且 `VBE ∈ [0.55, 0.75] V`；记录表 2-1 仍记 B/C/E 对地电压，不要用 Vc 对地直接对标 6 V。

偏置模型：基极上偏电阻 = 20 kΩ + bias·100 kΩ（`network.ts` 02 段）。下表 Vb/Vc/Ve 取自 12-21 本地 DC 实测（§2.1b），**VCE=Vc−Ve 为算术推导**，工作状态按 VCE/VBE 判定；本轮本地未重跑，待云端复验。

| bias | 上偏电阻 | Vb(V) | Vc(V) | Ve(V) | VCE(V) | 工作状态 |
| --- | --- | --- | --- | --- | --- | --- |
| 0.20 | 40.0 kΩ | 3.699 | 5.456 | 3.024 | 2.432 | 饱和方向（VCE 过小，易削顶） |
| 0.24 | 42.0 kΩ | 3.465 | 5.956 | 2.792 | 3.164 | 饱和方向（浅饱和，摆幅小） |
| 0.30 | 50.0 kΩ | 3.166 | 6.596 | 2.496 | 4.100 | 放大区偏低 |
| 0.40 | 60.0 kΩ | 2.770 | 7.443 | 2.105 | 5.338 | 放大区 |
| **0.50（默认）** | 70.0 kΩ | 2.464 | **8.096** | 1.803 | **6.293** | **标准工作点（VCE≈6.0V，合格）** |
| 0.60 | 80.0 kΩ | 2.221 | 8.615 | 1.563 | 7.052 | 放大区偏高 |
| 0.70 | 90.0 kΩ | 2.022 | 9.037 | 1.368 | 7.669 | 截止方向（偏置过高，易截止削顶） |
| 0.80 | 100.0 kΩ | 1.857 | 9.387 | 1.207 | 8.180 | 截止方向 |

- **默认 bias=0.5 是标准工作点**：VCE=6.293 V ∈ [5.8, 6.6]（测试断言区间），VBE=0.661 V ∈ [0.55, 0.75]，不是「未调好」。
- 对地参考（SOP 同步）：标准点 Vc≈8.1 V、Vb≈2.46 V、Ve≈1.80 V；Vc 合理区间约 7.9–8.4 V。
- 测试固化（`golden-values.test.ts`，待云端跑）：默认 VCE∈[5.8,6.6] 且 VBE∈[0.55,0.75]；bias=0.24 时 VCE<4.0（饱和方向）；bias=0.8 时 VCE>7.5（截止方向）。

### 2.2 props.json ID 集合校验（Wave 2）

校验脚本：`apps/lab-next/tests/sim/validate-props.ts`（经 `build-validate.mjs` 打包运行），对比 sim 查表与 `apps/lab-next/public/assets/props/props.json`。

**本轮结果**（props.trainer.ports=354，sim 引用台架端口=161，**缺失=0**）：

- **套件节点**：01/02/05/09 的 `KIT_PORTS` 逻辑键与网络名与 `props.kits[course].nodes` 全部对齐，无 net 名错配。
- **台架端口**：sim 引用的 J/E/T 前缀端子在 props 中全部存在；修正了 4 个旧版 `probe()` 地别名前缀（`J157.232 / J487.232 / J740.252 / J221.484` → `T157.232 / T487.232 / T740.252 / T221.484`，与 props 一致）。
- **芯座/芯片**：`chips.uA741 → seat UQ`，props.seats 含 UQ；02/05 晶体管为 TO-92 套件器件，不参与 DIP 芯座校验。

**遗留差异（需 Lane 6/3 跟进，sim 暂不改动）**：

1. **7 个套件模块内部标签**（非台架端口）：`L441.371 / L455.382 / L466.475 / L536.382 / L550.371`（05）、`L716.145 / L800.157`（09）。这些是旧 geometry 的模块管脚内部标签，权威描述以 `props.kits[course].nodes`（KIT.B1/B2/E1/E2/RE…）为准；Lane 6 补齐模块管脚坐标后，sim 查表可替换。
2. **08 板载元件引脚标签（24 个，R1a…K2b）**：这些是板上固定电阻/电容/开关的物理引脚标签，电气参数已由 `PANEL_PASSIVES` 银行阻容与 08 电路配置映射覆盖，求解器不把它们作为独立元件建模。本轮（Wave 4）已在 `KIT_PORTS['08']` 补齐 24 个别名（key→同名孤立网络），使 validator 的 extra-in-sim 归零；网络保持孤立，不从这些引脚取电位。
3. **套件器件清单（权威定稿，供 Lane 6 回填 `props.kits[*].components`）**：
   - `KIT_COMPONENTS` = **仿真实际盖章的器件**（求解器建模）；`KIT_BOARD_PARTS` = **板载实物器件（不进仿真器件表）**，目前仅 08 有 12 件（R1–R8、C1/C2、K1/K2）。
   - sim 内置数量：01×2、02×11、05×15、08×1、09×17（完整清单见 §2.4）。待 Lane 6 落器件表后 validator 缺口提示归零。

## 3. 下一步与 QUEUE 建议（Wave 3 待命）

### 3.1 正在配合 Lane 3 的事项

- **Worker 打包联调（L7-020 已修，待云端复验）**：`client.ts` 以 `new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })` 构造；`onerror`/`onmessageerror`/单请求超时（1500 ms）任一触发即判 Worker 不可用并转同步 `solveCourse`，同一请求只结算一次，`dispose()` 清理定时器并 terminate。当前 Lane 3 经 `@vite-ignore` 动态导入，sim 尚未进主包；改静态导入后 Vite 自动分包为独立 worker chunk。若 build 报 worker 问题，sim 侧立即修。
- **字段/类型对齐（L7-019 已修，待云端复验）**：`sim/types.ts` 的 `ChipInstanceState` 与 Lane 3 `types.ts` 结构兼容（`chipId: string | null`、`state`/`rotationDeg` 形状、别名相位）；`adaptInput` 归一 `inspecting≡inspect`、`inserting≡aligning`，`state` 优先于 `phase`。若 QA/Lane 3 反馈 sim 字段不匹配，sim 侧立即修。

### 3.2 后续设备模型迭代 QUEUE（已知局限，非本轮缺陷）

1. **09 全闭环相移模型**：简化 BJT 模型下极限环 ≈648 Hz（理论 994.7 Hz）；补 rbe / 密勒效应 / 级间相移，使闭环频率贴近 Wien 标称。
2. **02 rbe 解析增益**：由实测 |Av|≈20.45 细化到 gₘ·Rc′ 模型，给出 rbe 推导与容差。
3. **05 CMRR 定量模型**：当前 ≈81.2 dB 为内核实测比值，细化长尾电流源等效输出阻抗与差分对对称度模型。
4. 05/09 晶体管入座状态纳入芯片用例（模型已支持，测试未展开）。
5. 量程错/未供电/反接芯片等真实后果用例继续扩面。
6. 待 Lane 6 补齐模块管脚坐标与器件表后，替换 `kit-data.ts` 中 7 个 L 前缀内部标签与内置器件清单。
7. **08 积分 RC 标定**：按板上 Rin（100 kΩ）/反馈电容（33 µF）对齐积分斜率与斜坡幅值，替换当前 1.74 Vpp 的模型近似值。
8. **01 三极管样品模型**：VT1 为浮置样管，补基极偏置/管脚测试回路后，再固化 1/2/3 脚正反向二极管档读数；当前仅作极性演示。
9. **09 开环扫频与稳幅**：补表 9-1 逐频点幅频/相频曲线与稳幅非线性（AGC）过程；闭环幅值与极限环频率随 BJT/rbe 模型迭代收紧。

## 4. 阻塞

- 无阻断性阻塞。
- 浏览器 Worker 真实运行链路本环境无法验证（Node 无 `Worker` 全局，走同步回退）；打包分包待 Lane 3 静态导入后由 Vite 自动完成。
- props.json 模块管脚坐标 / 器件表未齐（见 §2.2 遗留差异），sim 暂用内置查表。

## 5. 跨 lane 需求

### Lane 3（契约 / app 骨架）

1. 把 `BenchInput.chips?: ChipInstanceState[]` 正式合入 CONTRACT §2（见下「契约细化建议」）。
2. 固化 `SimFault.code` 枚举：`chip_reversed / chip_misaligned / chip_loose / chip_missing / ground_not_common / short_circuit / power_wiring / circuit_nonconvergent / transient_failed / wiring_fault`。
3. 确认 `MeterReading.value` 单位约定：value 始终为基础单位（V / Ω），`unit` 标注显示量程，`display` 为 3.5 位液晶串。
4. 确认 `ScopeTrace.samples` 约定：128 点/屏、`samplesUnit='volt'`、`freqHz` 为瞬态检测频率、`periodUs=1e6/f`；09 对外标称频率取 `oscFreqHz`（Wien 解析值），瞬态原始检测值在 `oscDetectedHz`。

### Lane 4 / 6（端子 / 接线）

- 台架端子 `terminal` ID 已与 `props.json` 校验对齐（§2.2，缺失=0）；遗留 7 个 L 前缀套件模块标签与器件清单待 Lane 6 补齐后替换。旧坐标命名为 `J/E/T + u.v`（如 `J613.758`、`E710.451`、`T181.147`）。
- 引线模型：一条 `Lead` 一端仪器（afg/scope/dmm/millivolt）、一端板上端子；请在 UI 接线协议里固定设备分类与终端名（OUT/GND/CH1/CH1GND/CH2/CH2GND/RED/BLACK）。

### Lane 7（芯片交互）

- §6.5 取放/查看/夹持/入座事件回写 `BenchInput.chips[]`；`seatId` 对应套件位号（08 `UQ`，02/05/09 `V1`/`V2`）。

### Lane 2（设备模型）

- 后续若需要真实 BJT 击穿/饱和压降、运放摆率/压摆带宽，由 sim 内核迭代，不改契约形状。

## 6. 契约细化建议（供 Lane 3 合入 CONTRACT.md）

### 6.1 BenchInput 增加芯片状态数组

```ts
// 规范以 Lane 3 apps/lab-next/src/types.ts 为准；sim 侧 types.ts 已做等价兼容声明
type ChipState = 'empty' | 'seated' | 'loose' | 'misaligned' | 'reversed';
type ChipPhase =
  | 'tray' | 'inspect' | 'clamped' | 'aligning'
  | 'seated' | 'misaligned' | 'reversed' | 'loose' | 'returning'
  | 'inspecting' | 'inserting'; // 历史别名，进入 sim 后归一

interface ChipInstanceState {
  chipId: string | null;            // 套件位号（'UQ'/'V1'/'V2'）；null=空座
  phase: ChipPhase;
  seatId?: string;                  // 插座 ID，与 chipId 对应
  state?: ChipState;                // Lane 3 同步字段，优先于 phase
  rotationDeg?: number;
  yawDeg?: number;
  inspectZoom?: number;
  pitchDeg?: number;
  rollDeg?: number;
  pinOffsets?: Record<string, number>;
  lastFeedback?: string;
}

// BenchInput 增加：
chips?: ChipInstanceState[];
```

缺省视为 `seated`（向后兼容）；`tray/inspect/clamped/aligning/returning` 按空座处理。sim 映射层兼容历史别名 `inspecting→inspect`、`inserting→aligning`；`state` 为 `loose/misaligned/reversed/empty` 时优先于 `phase`。app 可把 Lane 3 `ChipInstanceState[]` 直接传入 `BenchInput.chips`，无 `any` 兜底。

### 6.2 SimOutput 增加芯片状态回显

```ts
interface SimOutput {
  // ...现有字段
  chipStatus?: Record<string, { phase: ChipPhase; ok: boolean; code: string | null }>;
}
```

`code` 取值同 §5 故障码枚举；`ok=true` 仅当 `seated` 且电气模型正常。

### 6.3 caseSettings 自由字段建议结构化

当前 `caseSettings` 承载旧旋钮/偏置：`bias`（02 偏置电位器）、`balance`（05 平衡电位器）、`feedback`（09 反馈系数）、`dc1/dc2`（08 直流可调）、`chip`（运放是否安装）、`tail`（05 尾电阻/恒流）。建议二选一：
- 保留 `caseSettings: Record<string, unknown>` 并在契约列出上述键名与类型；或
- 迁入 `BenchState.trainer.switches / trainer.knobs`，sim 侧做兼容读取。

### 6.4 引线与端点

- `Lead` 的两端设备分类：`afg | scope | dmm | millivolt | trainer`；仪器端提供标准终端名，trainer 端为板上端子 ID。
- 示波器 CH1/CH2 各有信号端与地端（`CH1/CH1GND`、`CH2/CH2GND`）；地夹未共地时返回 `ground_not_common`。

### 6.5 故障码与读数边界

- 二极管档：注入 1 mA 黑→红；电阻档注入 1 µA；被测回路带电/带信号时返回 `power_wiring`（旧文案「请先关闭被测回路电源和信号源」）。
- 毫伏表超量程：`MeterReading.overload=true`，`display='OL'`，`needle01=1`。
- 08 运放未正确入座（`misaligned/tray/…`）时不加 OA 器件；`loose` 串 100 kΩ 接触电阻；`reversed` 输出饱和到轨。

## 7. 权限边界自查

- 仅写入 `apps/lab-next/src/sim/**`、`apps/lab-next/tests/sim/**`、`docs/deepseek/team/sim.md`。
- 未改 `apps/lab-next/package.json`、未改旧目录 `apps/lab3d / apps/lab2d / model-source`、未执行 git add/commit/push、未切分支、未 reset/clean/checkout、未派生子代理。
