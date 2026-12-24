# ngspice WASM 选型评估（P1 调研）

日期：2026-12-24  
范围：`apps/lab3d` 离线实验台（本地 `launch.ps1` / `launch.py`，校园网 12 Mbps，不向根 `package.json` 引入 40 MB 级依赖）。  
目标：为 P2 接入真实 BJT（9013 / 2N2222）与 µA741 宏模型、在 01/02/05/08/09 五个实验中与现有 JS 求解器双跑对照，选择可落地的单线程 WASM 方案。

> 说明：以下体积均为 2026-12-24 实测/查询结果。gzip 体积用 Node `zlib.gzipSync(..., {level:9})` 对 npm 包内实际 JS 产物测得；未安装任何包到项目。

## 1. 候选方案对比

| 方案 | 版本 / 来源 | 原始体积 | gzip 体积 | 线程 / COOP-COEP | 许可证 | 内存与释放 | 结论 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **eecircuit-engine** | `1.9.0`，`eelab-dev/EEcircuit-engine`（npm `eecircuit-engine`） | ESM `20,346,804 B`（19.4 MiB）；npm 解包 `43.1 MB`（含 UMD + ESM + d.ts）；tarball `11.53 MB` | **`5,644,465 B`（5.38 MiB）**（ESM 单文件） | 单线程；Emscripten `ASYNCIFY=1`，`ENVIRONMENT="web,worker"`；**不需要 SharedArrayBuffer / COOP-COEP** | 包 MIT；内嵌 ngspice 为混合许可证（Modified BSD + LGPL-2.1 KLU/tclspice/numparam + MPL-2.0 OSDI 等），npm 包只带 MIT LICENSE，需自行补 ngspice `COPYING` 与源码/声明 | `ALLOW_MEMORY_GROWTH=1`；单实例复用；内部 `destroy all` + `remcirc` 清理；官方 500 次复用测试堆增长 < 64 MiB；无公开 `destroy()`，硬释放需终止 Worker | 成熟度最高（1.9.0、有回归/浏览器/堆测试），但体积大、Asyncify 全局 `prompt` 回调不可重入，需串行队列 |
| **@o.z/ngspice-wasm** | `0.0.0`，`z-wasm/ngspice-wasm`（ngspice-46） | `ngspice.js` `7,211,245 B`（6.88 MiB，`SINGLE_FILE=1` 内嵌 wasm）；npm 解包 `7.27 MB`；tarball `2.49 MB` | **`2,456,561 B`（2.34 MiB）** | 单线程；构建 `--enable-pthread=no`；**不需要 SharedArrayBuffer / COOP-COEP** | 包 BSD-3-Clause；内嵌 ngspice 混合许可证（Modified BSD + LGPL-2.1 KLU/tclspice/numparam + MPL-2.0 OSDI；构建关闭 XSPICE/OSDI，启用 CIDER/KLU/FFTW）；包内带 `COPYING` | `INITIAL_MEMORY=256MB`、`STACK_SIZE=10MB`、`ALLOW_MEMORY_GROWTH=1`；MEMFS；无公开销毁 API，硬释放/超时需终止 Worker；可复用同一模块 | 体积最小、API 直接（`_main` / `_ngSpice_Command` / `FS`），但版本 `0.0.0`、单维护者、社区验证少，256 MB 初始内存需在低端设备验证 |
| **ngspice Emscripten 自裁剪编译** | 官方 ngspice 源码 + 自写 `builder.sh`（参考 z-wasm 构建） | 估算 `3–5 MB`（`-Oz` + 关闭 CIDER/KLU/FFTW/OSDI/XSPICE + 去掉 `EXPORT_ALL`） | 估算 **`1.2–1.8 MB`**（需实际构建后测量） | 单线程（`--disable-openmp`、`--enable-pthread=no`）；无需 COOP-COEP | 同 ngspice 混合许可证；自裁剪可只保留 Modified BSD 核心（关闭 KLU/numparam/OSDI 可减少 LGPL/MPL 组件），合规最可控 | 可自定义 `INITIAL_MEMORY`（建议 32–64 MB）+ `ALLOW_MEMORY_GROWTH=1`；无销毁 API，Worker 终止释放 | 长期最优（体积/许可证/API 可控），但需要 Emscripten 工具链与持续维护，P2 前需先产出可复现构建 |
| **@tscircuit/ngspice-spice-engine** | `0.0.30`，`tscircuit/ngspice-spice-engine` | npm 解包 `47,966 B`（薄封装） | 约 `10 KB` 级 | 取决于底层 eecircuit-engine（单线程） | MIT | 复用 eecircuit-engine 单例；不独立管理内存 | 不是独立 WASM 引擎，动态 import eecircuit-engine；其 PSpice 兼容改写与结果转图逻辑可参考，但运行时仍需 20 MB eecircuit |
| **WebSpice** | `jwt625/WebSpice`（GitHub，MIT） | 应用源码，非 WASM 发行包 | — | 使用 eecircuit-engine + Web Worker + Comlink | MIT | Worker 内运行 eecircuit-engine | 架构参考（Worker 隔离 + 串行仿真），不作为依赖 |
| **@strategicprojects/dune-sim**（备选） | `0.23.1`，`milkway/dune` | npm 解包 `11.3 MB` | 未实测 | 单线程 WASM（SPICE3f5/ngspice 衍生） | `BSD-3-Clause AND ECL-2.0` | 新项目，生态/验证少 | 可作备选，但许可证含 ECL-2.0，需法务确认 |

### 关键实测数据

- `eecircuit-engine@1.9.0`：`dist/eecircuit-engine.mjs` 20,346,804 B → gzip9 **5,644,465 B**；`eecircuit-engine.umd.js` 20,185,360 B；tarball 11,534,062 B。
- `@o.z/ngspice-wasm@0.0.0`：`ngspice.js` 7,211,245 B → gzip9 **2,456,561 B**；tarball 2,490,677 B。
- 两者均为单线程：eecircuit 使用 Asyncify（`ASYNCIFY=1`、`ENVIRONMENT="web,worker"`），ngspice-wasm 显式 `--enable-pthread=no`。**不需要 `SharedArrayBuffer`，因此本地启动器无需添加 COOP/COEP 响应头**。
- 本地 `launch.ps1` / `launch.py` 已补 `.wasm -> application/wasm`；当前启动器不做 gzip 压缩，所以本地首次加载按原始体积计（ngspice-wasm 7.2 MB vs eecircuit 20.3 MB）。若后续通过带 gzip 的静态服务器分发，再按上表 gzip 体积估算。

## 2. 许可证与合规要点

- ngspice 主许可证是 **Modified BSD**，但源码树包含不同许可证文件：`src/maths/KLU`、`src/tclspice.c`、`src/frontend/numparam` 为 LGPL-2.1；`src/osdi` 为 MPL-2.0；`src/xspice` 多为 public domain（`xspice/icm/table` 为 GPL-2.0+）。
- `@o.z/ngspice-wasm` 构建参数：`--disable-xspice --with-osdi=no --enable-cider --with-klu=yes --with-fftw=yes`，仍包含 KLU（LGPL-2.1）与 CIDER；包内附 `COPYING`。分发 WASM 二进制时需保留版权/许可证声明，并满足 LGPL 对可重链接/源码提供的要求（至少随仓库提供对应源码与构建脚本）。
- `eecircuit-engine` 包本身 MIT，但内嵌 ngspice 二进制；npm 包仅带 MIT `LICENSE`，未在包内看到 ngspice `COPYING`。若采用，需在项目 `THIRD_PARTY_NOTICES.md` 补充 ngspice 许可证与源码来源。
- 自裁剪编译可关闭 KLU/numparam/OSDI/CIDER，只保留 Modified BSD 核心 + 必要器件，显著降低许可证复杂度；建议 P2 若走自裁剪路线，在构建脚本中显式记录 configure 参数与许可证清单。

## 3. 重复运行内存释放与超时终止

两个候选都没有可靠的“销毁 WASM 实例”公开 API，且 WASM 线性内存一旦增长不会自动归还：

1. **单 Worker 串行复用**：每个实验台只创建一个专用 Worker；Worker 内只保留一个 WASM 模块实例，按队列串行执行 `{id, netlist, analysis}` 请求。避免并发实例（eecircuit 的全局 `prompt`/Asyncify 回调不可重入；ngspice-wasm 的 `_main` 也不是并发安全）。
2. **运行间清理**：每次运行后执行 `destroy all`（ngspice 命令）并清理 MEMFS 中的临时文件；eecircuit 内部已做 `destroy all` + `remcirc`，其 500 次复用测试堆增长 < 64 MiB。ngspice-wasm 可在 `_main` 后调用 `_ngSpice_Command("destroy all")`，并复用同一模块。
3. **硬释放**：页面隐藏/切换实验/连续失败时 `worker.terminate()`，整个 WASM 实例与线性内存随 Worker 释放；下次需要时再懒加载新 Worker。这是唯一可靠的“内存回收”手段。
4. **超时终止**：主线程为每次请求设置 `timeoutMs`（建议 3–8 s，振荡器瞬态可放宽到 15 s）；超时后直接 `worker.terminate()` 并重建 Worker，同时回退到现有 JS 求解器，避免主线程卡死。WASM 运行放在 Worker 内，主线程只做消息通信与 UI。
5. **内存预算**：`@o.z/ngspice-wasm` 初始 256 MB 线性内存（`INITIAL_MEMORY=256MB`），桌面浏览器可接受但低端设备/多标签页需实测；自裁剪构建建议把 `INITIAL_MEMORY` 降到 32–64 MB 并保留 `ALLOW_MEMORY_GROWTH=1`。eecircuit 默认内存增长策略较温和，但单文件 20 MB 解析/编译本身有首屏成本。

## 4. 后台静默懒加载架构（零阻塞首屏）

```text
主线程 (main.js / analog-case.js / real-case.js)
  ├─ 首屏：只加载现有 JS 求解器，不 import WASM
  ├─ 空闲/首次进入实验后：requestIdleCallback(() => ensureNgspiceWorker())
  │     └─ new Worker(new URL('./ngspice-worker.js', import.meta.url), {type:'module'})
  │           ├─ import createNgspiceModule / eecircuit Simulation
  │           ├─ locateFile -> './vendor/ngspice/ngspice.js' (或 .wasm)
  │           └─ 预热：加载模块 + 跑一个最小 RC .op 自检
  ├─ 请求：{id, netlist, analysis, timeoutMs}
  │     └─ 主线程计时器；超时 -> worker.terminate() + 重建 + 回退 JS
  └─ 响应：{id, ok, variables, data} -> 映射回原节点名（reverseNodeMap）
```

- **零阻塞首屏**：WASM 模块只在 `load` 事件后或 `requestIdleCallback` 中加载；实验台初始渲染/3D 场景不等待 WASM。可在设置中提供“高精度模型（ngspice）”开关，默认关闭或首次使用时提示。
- **本地离线**：WASM 文件放 `apps/lab3d/vendor/ngspice/`，由 `launch.ps1` / `launch.py` 以 `application/wasm` 提供；不依赖 CDN。`SINGLE_FILE=1` 方案只需一个 JS 文件，部署最简单。
- **回退与双跑**：WASM 加载失败、超时或结果异常时自动回退现有 JS 求解器；开发/验收模式可同时跑两套并记录差异（见 P2）。
- **缓存与复用**：Worker 常驻；同一模块实例复用；页面 `pagehide` 时 `terminate()`；避免在多个 Worker 中重复实例化（内存翻倍）。

## 5. 推荐结论

- **P2 快速验证首选**：`@o.z/ngspice-wasm@0.0.0`（单文件 7.2 MB raw / 2.46 MB gzip，API 直接，单线程，无需 COOP-COEP），但需接受 `0.0.0` 版本与 256 MB 初始内存风险，并在仓库补齐 ngspice `COPYING`/源码声明。
- **若更看重成熟度/命令循环**：`eecircuit-engine@1.9.0`（有回归/浏览器/堆复用测试，Asyncify 命令循环），代价是 20.3 MB raw / 5.64 MB gzip 与全局状态不可重入。
- **长期目标**：基于 ngspice 官方源码做自裁剪 Emscripten 构建（关闭 CIDER/KLU/FFTW/OSDI/XSPICE，`-Oz`，`INITIAL_MEMORY=32–64MB`，`SINGLE_FILE=1`），把体积压到约 1.2–1.8 MB gzip 并简化许可证；P2 先用现成包打通流程，再决定是否投入自构建。

## 6. P2 实施方案：真实 BJT / µA741 宏模型 + 5 实验双跑

### 6.1 模型与网表准备

1. **器件模型库**（新增 `tools/ngspice-spike/models/`，不放入根依赖）：
   - `bjt-9013.lib` / `bjt-2n2222.lib`：Gummel-Poon 参数（`IS/BF/BR/NF/NR/VAF/IKF/ISE/NE/RB/RC/RE/CJE/CJC/TF/TR` 等），替换当前简化 `q9013`（`IS=1.2e-14, BF=120, BR=2, VAF=100`）。
   - `ua741.lib`：µA741 宏模型（Boyle 或 TI/National 宏模型 `.subckt uA741 ...`），提供 5 引脚顺序与电源引脚映射。
2. **翻译器扩展**（`tools/ngspice-spike/netlist-translator.mjs` 已预留接口）：
   - 现有 `options.oampSubckt` / `oampInclude` / `oampLib` / `oampPinOrder` / `oampSupplyNodes` 可直接把理想 OA 替换为 `XOA1 ... uA741`；当前默认会为每个 OA 生成与 `e.vcc/e.vee` 一致的本地直流源，也可通过 `oampSupplyNodes` 复用真实电源节点。
   - 下一步增加 `options.bjtModels` / `options.diodeModels`（按 `modelId` 或器件 ref 覆盖模型卡），以及 `options.modelsLib` 追加 `.include`。
   - 为 DMM 合规钳位（`I` 元素 `compliance`）增加 ngspice 行为源/二极管钳位模板（P2 若双跑 DMM 档位需要）。
3. **起振与初值**：翻译器已为 09 闭环在 `panel_C3` 电容实例行直接输出 `IC=0.02` 并给 `.tran` 加 `uic`；为 08 积分器反馈电容拓扑生成单节点输出初值 `.ic V(node)=0`。P2 需在真实 ngspice 中验证电容 `IC=` 与 `.tran ... uic` 的起振行为及收敛性。

### 6.2 双跑对照脚本（P2 新增 `tools/ngspice-spike/compare-ngspice.mjs`）

1. 复用 `test-physics-fixes.mjs` 的 5 实验/08 六组态/09 闭环网表生成逻辑，为每个用例生成 `.op` / `.ac` / `.tran` 网表。
2. 在 Node 中加载 WASM（`@o.z/ngspice-wasm` 或 `eecircuit-engine`），写入 MEMFS，运行并解析结果；用 `reverseNodeMap` 把 SPICE 节点名映射回 `KIT.*` / `J*` 节点。
3. 与现有 JS 求解器逐项对比并输出表格：
   - **01**：二极管正向压降（目标 ~0.652 V）、反向/开路 OL、毫伏表 0.8 Vrms。
   - **02**：静态工作点（B/C/E、UCE≈6 V）、空载/有载增益、输入/输出电阻。
   - **05**：静态六点、差模/共模单端与双端输出、实测输入 RMS、CMRR（尾电阻/恒流源分档）。
   - **08**：六组态（反相/同相/加法/减法/积分/微分）输出与调零偏差；积分器斜坡方向与幅值。
   - **09**：闭环起振频率/幅值/失真、A–B 断开后的开环反馈 `AuF`、`F`、`R_F+R_P`。
4. 容差先按现有验收带宽（如 05 Ad/Ac rel 15%、CMRR 分档区间；08 增益 ±10%；09 频率/幅值按模型标定后收紧），输出 `PASS/DIFF/FAIL` 与最大偏差；差异项记录到 `tools/ngspice-spike/NGSPICE_DIFF.md`。
5. 性能/稳定性：记录每次运行耗时、WASM 内存峰值、超时/失败次数；验证 09 振荡器在 `.ic` + `uic` 下可重复起振。

### 6.3 接入顺序与风险

1. 先接入 `@o.z/ngspice-wasm` 跑通 01/02/05/08/09 的 `.op` 与 `.tran`，确认电容 `IC=0.02` + `.tran ... uic`、`B` 行为源（理想 OA）与 `.model` 语法。
2. 再替换真实 BJT 与 µA741 宏模型，观察 09 起振频率是否从当前 JS 简化模型的 ~733 Hz 回归到更接近理论 994.7 Hz；记录模型差异。
3. 最后把 Worker 懒加载与回退接入 `apps/lab3d`（注意：`game/runtime.js` 是打包产物，本轮按红线未修改；P2 需由构建流程重新生成或由负责渲染分支合并后统一构建）。
4. 主要风险：WASM 初始内存 256 MB；eecircuit 全局状态不可重入；ngspice 混合许可证合规；电容 `IC=`/振荡器收敛需实测；真实宏模型可能暴露当前电路参数（如 09 反馈电阻/电容）与理论值的偏差，需要按实验标定而非直接替换。

## 7. 参考来源

- npm registry 元数据：`eecircuit-engine@1.9.0`、`@o.z/ngspice-wasm@0.0.0`、`@tscircuit/ngspice-spice-engine@0.0.30`、`@strategicprojects/dune-sim@0.23.1`（`npm view` / unpkg `?meta`）。
- EEcircuit-engine 仓库：<https://github.com/eelab-dev/EEcircuit-engine>（`Docker/run.sh` 构建参数、`src/simulationLink.ts`、`test/retention.ts`、`test/test-wasm-reuse.ts`）。
- ngspice-wasm 仓库：<https://github.com/z-wasm/ngspice-wasm>（`builder.sh`、`README.md`、`ngspice.d.ts`）。
- tscircuit ngspice-spice-engine：<https://github.com/tscircuit/ngspice-spice-engine>。
- WebSpice：<https://github.com/jwt625/WebSpice>。
- ngspice 许可证：<https://github.com/ngspice/ngspice/blob/master/COPYING>。
