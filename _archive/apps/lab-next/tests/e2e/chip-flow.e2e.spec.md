# 芯片交互 + 五课直达 E2E 用例规格（Lane 7 qa）

> 对应问题单：L7-001（P0，用户点名硬需求）、L7-027（02 静态工作点口径）。
> 产品口径：真实大学实验课课前云端预习模拟；芯片操作必须与线下实验室一致、可发现、有反馈、可恢复。
> 验收矩阵对齐：`docs/deepseek/sop/ACCEPTANCE-matrix.md` §5.1（C1–C8）、§7 通用负向用例、§8 线下对应检查项。
> 可执行 runner：`apps/lab-next/tests/e2e/run-e2e.mjs`（MainAgent 在云主机执行；本地 Windows 不跑，见 RESOURCE_POLICY.md）。

## 0. 通用前置与等待规则

- 被测：新应用 `apps/lab-next`；课程 08（运放线性应用，µA741 / DIP-8 芯座 UQ），其余需插芯片课程复用同一套用例。
- 直达：URL `/?lab=<courseId>`，不靠页面点击；runner 对每课独立 goto。
- **就绪等待**：轮询 `window.__lab` 存在；若应用暴露 `window.__lab.ready === true` 则以其为准（L7-017/L7-026 待 Lane 3 落地）。**禁止固定长延时当就绪判据**；就绪耗时 `readyMs` 记入结果。
- 前置：进入实验台，台面电源关闭；芯片在工位旁托盘/料位。
- 通用约束：操作队列语义按产品定义；Esc 随时取消并恢复到操作前状态；仿真不得静默按正确芯片计算。

## 1. 五课直达 smoke（SMOKE-01…05）

| 用例 | 课程 | 期望 |
|---|---|---|
| SMOKE-01 | 01 常用电子仪器的使用 | 直达后顶栏标题正确；引导步骤渲染；画布有尺寸；读数链路可挂 |
| SMOKE-02 | 02 单级共射放大电路 | 同上；另见 §3 UCE 校验 |
| SMOKE-03 | 05 差分放大电路 | 同上 |
| SMOKE-04 | 08 运算放大电路的线性应用 | 同上；芯片托盘/芯座/夹具就位 |
| SMOKE-05 | 09 RC 正弦波振荡电路 | 同上；报告频点 800/900/950/1000/1050/1100/1200/1300 Hz |

失败判据：直达后空白/报错；顶栏与课程不符；引导步骤不渲染；画布尺寸 0；`__lab` 长时间不可用。

## 2. 芯片用例 CHIP-01…12（矩阵 C1–C8 映射）

### 2.1 真实状态机与可用按钮（`src/ui/chip-hint.ts` PHASE_ACTIONS，runner 严格匹配）

| 探针 phase/state | 可用按钮（文案必须一致） |
|---|---|
| `tray` | 查看芯片 |
| `inspect` | IC 夹夹持、取消 |
| `clamped` | 对准芯座、取消（`clamp()` 会直接进入 `aligning`，`clamped` 为瞬时中间态，不停留） |
| `aligning` | 入座、取消 |
| `seated` | 压紧、拔出芯片、更换芯片、放回托盘 |
| `loose` | 重新压紧、拔出芯片 |
| `misaligned` | 重新对准、拔出芯片 |
| `reversed` | 旋转 180° 重对齐、拔出芯片 |
| `empty` | 从托盘取芯片 |

> 注意：拔出后 livePhase 回到 `tray`（提示条只有「查看芯片」），**不存在**「从托盘取芯片」按钮，除 `empty` 态外；`更换芯片` 仅 `seated` 态可用，`loose` 态只有重新压紧/拔出芯片。

### 2.2 runner 执行序列（与状态机一致；按钮找不到即记失败，不静默继续）

| 用例 | 操作序列 | 断言 |
|---|---|---|
| CHIP-01 查看 | tray → 点「查看芯片」 | phase=`inspect`；探针 chipId/held 可读 |
| CHIP-02 夹持 | inspect → 点「IC 夹夹持」 | phase ∈ [`clamped`,`aligning`]（clamp 直达 aligning） |
| CHIP-03 对准阶段 | 调 `app.setRotationDeg(0)` 确认钩子生效 | phase=`aligning`；rotationDeg≈0°（±1°）；**不再点「对准芯座」** |
| CHIP-04 入座（未压紧） | aligning → 点「入座」 | state=`loose` |
| CHIP-05 压紧 | loose → 点「压紧」 | phase/state=`seated`；`chipStatus.ok===true` |
| CHIP-06 拔出 · 空座 | seated → 点「拔出芯片」 | phase=`tray`，state=`empty` |
| CHIP-07 插反反馈 | 查看 → 夹持 → `setRotationDeg(180)` → 入座 | state=`reversed`；chipStatus 码 `chip_reversed`；随后点「拔出芯片」恢复 tray/empty |
| CHIP-08 插偏反馈 | 查看 → 夹持 → `setRotationDeg(60)` → 入座 | state=`misaligned`；chipStatus 码 `chip_misaligned`；再拔出恢复 |
| CHIP-09 未压紧反馈 | 查看 → 夹持 → `setRotationDeg(0)` → 入座 | state=`loose` |
| CHIP-10 压紧后换芯片 | loose → 点「压紧」→ seated → 点「更换芯片」 | phase=`tray`，state=`empty`（更换芯片仅 seated 可用） |
| CHIP-11 Esc 取消恢复 | 查看 → inspect → 按 Esc | phase=`tray` |
| CHIP-12 复位后可重新开始 | tray → 点「查看芯片」 | phase=`inspect`；重进 `?lab=08` 探针/持久态可读 |

### 2.3 旋转钩子纪律

- `setRotationDeg` 在 `ChipController` 上；`__lab.app` 是 `SceneApp`，由 Lane 3 提供公有转发 `app.setRotationDeg(deg)` 并刷新探针。runner 要求 `typeof lab.app.setRotationDeg === 'function'`，**钩子缺失直接记失败**；禁止静默回写快照 `rotationDeg`（无效）。
- 钩子仅在 `inspect`/`aligning` 阶段生效；调用后轮询探针 `rotationDeg` 等于目标值（±1°）再入座。确定性判定：180°→`reversed`、45°~90°→`misaligned`、0°→`loose`。

### 2.4 电气后果联动（贯穿 CHIP-05/06/07/08/09）

- 入座后上电验证：供电后电路按芯片组态工作；测量链路（信号源/示波器/万用表/毫伏表）读数与讲义一致；装错/未装不得出现「正确读数」。
- sim 侧故障码已备：`seated / reversed / misaligned / loose / missing`（见 `tests/sim/chip.test.ts`）；E2E 需核验故障是否真正反映到仪表读数，而非仅写 ChipState。

## 3. 02 静态工作点 UCE 校验（L7-027）

- **合格判据**：`VCE = C − E ∈ [5.5, 6.5] V`，且 `VBE = B − E ∈ [0.55, 0.75] V`；**不要用 Vc 对地直接对标 6 V**。
- 取值口径（v0.5 契约，Lane 2 已落地）：读 `window.__lab.hudReadings.nodeVoltages`（回退 `window.__lab.simOutput.nodeVoltages`），电极键 **`B`、`C`、`E`**，兼容别名 `KIT.B/KIT.C/KIT.E`、`q_B/q_C/q_E`；05/09 为 `B1/C1/E1`、`B2/C2/E2`，本用例只覆盖 02。
- 参考对地电压（默认 bias=0.5）：B≈2.464、C≈8.096、E≈1.803；对应 VCE≈6.293、VBE≈0.661 落在区间内。
- runner 断言：轮询 simOutput/hudReadings 非空（15s）；缺电极键或 `powered===false` 记 **fail**（error 列明缺键与现有键），不记 pending；越界记 fail；真实读数写入 `result.json` `uceCheck`（verdict: pass/fail），不编造结果。

## 3.5 布局 / 可读性断言（T5-10，L7-033）

> runner `layoutCheck(page,label,vw,vh)`，结果入 `result.json.layout` 数组；任一断言失败即该用例 fail 并截图 `shots/layout-<label>-<vw>x<vh>.png`。

**稳定选择器**

| 区域 | 选择器 | 容器 |
|---|---|---|
| topbar | `[data-hud-region="topbar"]` | `#shell-topbar` |
| guide | `[data-hud-region="guide"]` | `#shell-timeline` 内 `.lab-ui-root` |
| chip | `[data-hud-region="chip"]` | `#shell-hint` 内 `.lab-ui-root` |
| readouts | `#hud-readouts` / `[data-hud-region="readouts"]` | 读数卡 |
| status | `[data-hud-region="status"]` | `#shell-status`，`display:none` 时跳过重叠 |

**断言明细**

1. **区域不重叠**：topbar×guide、topbar×readouts、guide×chip、guide×readouts、chip×readouts、status×guide、status×chip、status×readouts；矩形相交面积 > 4px² 即 fail。topbar×chip 允许不相交，但 chip 顶部必须在 topbar 底部之下。
2. **视口内 + 最小尺寸**：五区域 `x≥0、y≥0、right≤vw+1、bottom≤vh+1`；guide/chip 高度 ≥120px、宽度 ≥260px。
3. **底色 / 对比度 / 性能守卫**：guide、chip、readouts 面板根 `backgroundColor` alpha ≥0.85（解析 rgba/rgb，实底，**不再要求 blur**）；性能守卫：`backdropFilter` 必须为 `none`/空，若为 `blur(...)` 记 failure「大面积 backdrop-filter 拖慢 SwiftShader 软件合成」。guide 内 `.guide-step__title`/`.guide-step__why`/`.guide-step__observe` 与 chip 内 `.chip-hint__feedback` 的 computed color，按 WCAG 相对亮度公式、面板底色叠加到近黑 `#0a0f16` 上算对比度，**≥4.5**；失败输出元素文本 + 颜色值。
4. **按钮不换行/不溢出/不重叠**：guide 与 chip 内所有 `button`：`white-space` 必须为 `nowrap`（否则 fail）；`scrollWidth ≤ clientWidth+1`、`scrollHeight ≤ clientHeight+2`、`rect.height ≥ 32`；两两按钮矩形不重叠；chip 按钮文字完整在 rect 内；`#shell-hint` 不得 `scrollWidth > clientWidth+1`。每按钮遥测入 `regions.<key>Buttons[]{text,chars,fontSize,whiteSpace,w,h,scrollW,clientW}`。
5. **guide 自滚动可达底**：guide 内容超出 `clientHeight+1` 时 `overflowY` 必须为 auto/scroll，并模拟滚到底（`scrollTop` 达到 `scrollHeight−clientHeight`，±1px）；`overflowY=hidden` 而内容溢出即 fail。明细 `regions.guideScroll`。
6. **读数卡不横向溢出**：读数卡每行及行内标签/数值 span 不得 `scrollWidth > clientWidth+1`；记录行数 `regions.readoutsRows`。
7. **视口矩阵**：smoke 五课各在 1600×1000 跑一次；1366×768 五课（01/02/05/08/09）各跑一次 layoutCheck（只做布局断言，每轮 `page.goto('?lab=xx')` 重新加载，`finally` 复位 `page.setViewportSize({width:1600,height:1000})`；单课失败只记 layout failure，不关闭/污染主上下文）；chipFlow 开始前在 1600×1000 跑一次。合计 11 轮。相机初始视角由 Lane 3 调整，runner 不依赖具体相机数值；截图断言仍以现有 `__lab.ready` 等待为准。
8. **API 归属**：视口/导航/求值/截图/点击/键盘均为 `page.*`；`context.*` 仅允许 `newPage/close` 等 BrowserContext 方法（`context.setViewportSize` 非 Playwright API）。本地 `_mock-api-check.mjs` 静态校验 API 名，真浏览器行为待云端复跑。

## 4. 截图与结果回传

- 每用例结束截图：`docs/deepseek/qa/cloud-runs/<YYYY-MM-DD>/shots/`（`course-<id>.png`、`chip-01…12-*.png`、`course-02-uce.png`）。截图参数：`timeout:60000`（不用默认 30s，防同机 GPU 争抢字体加载超时）、`animations:'disabled'`、`caret:'hide'`；截图失败入 failures 但不抛断整个 context。
- 汇总：`result.json`（smoke 列表、chipFlow 提示与按钮、uceCheck、`layout` 每轮区域/断言明细、console/pageErrors/requestFailed/badResponses、就绪耗时、`summary`/`ok` 闸门）。
- 失败用例需在 ISSUES.md 回写：现象、证据（文件:行号 / 截图路径）、归属 lane、状态。

## 5. 落地备注

- 框架：云主机 Playwright 1.66 + chromium；软件渲染 flags：`--use-gl=swiftshader --disable-gpu --disable-dev-shm-usage`。
- 拾取：只读探针 `window.__lab.chip`；QA 钩子走 `window.__lab.app.setRotationDeg`（SceneApp 转发），不硬编码屏幕坐标。
- 五课引导/自由/记录/报告/复核全链路用例另起 `lab-flow.e2e.spec.md`，与本规格并列。
