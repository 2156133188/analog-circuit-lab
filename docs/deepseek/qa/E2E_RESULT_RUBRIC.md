# E2E `result.json` 判读对照表（Wave 5 起，云端回传即逐项比对）

> 数据源：`docs/deepseek/qa/cloud-runs/<YYYY-MM-DD>/result.json`（runner `apps/lab-next/tests/e2e/run-e2e.mjs` 产出）。
> 判读纪律：未在云端真实日志中看到的项不标 pass；`navigatedAborted` 不计失败；404/4xx/5xx、pageerror、非导航取消的 requestFailed 必须计入失败。
> 本地 Windows 不跑浏览器/构建；本对照表只用于 Chief 回传云结果后逐项核对。

## 1. 顶层字段

| 字段 | 类型 | pass 判据 | 备注 |
|---|---|---|---|
| `ok` | boolean | `true` | 汇总闸门：smoke/chip/layout/uce 全过且三类采集项为 0；`false` 时按 `failures` 逐条定位 |
| `summary.smokeTotal` | number | 5 | 五课 01/02/05/08/09 |
| `summary.smokeFailed` | number | 0 | 任一课 ready 超时或抛错即非 0 |
| `summary.chipSteps` | number | 14（CHIP-01…12 + 07b/08b 两步恢复） | 主用例 12 步，恢复步 2 步 |
| `summary.chipFailed` | number | 0 | 任一 chipFlow 步 `ok=false` 即非 0 |
| `summary.layoutTotal` | number | 7（smoke 五课 + 1366×768 补测 + chipFlow 开始前） | 每轮 `layout[]` 条目 |
| `summary.layoutFailed` | number | 0 | 任一 layout 轮 `ok=false` 即非 0；明细见 `layout[]` 与 `shots/layout-*.png` |
| `summary.uce` | string | `pass` | 另见 §3；`fail`/`error` 均不通过 |
| `summary.pageErrors` | number | 0 | 未捕获 JS 异常 |
| `summary.requestFailed` | number | 0 | 非导航取消的请求失败 |
| `summary.badResponses` | number | 0 | HTTP 4xx/5xx（含 404） |
| `summary.failures` | number | 0 | 汇总失败条目数 |

## 2. `smoke[]` 逐课核对

| 子字段 | pass 判据 |
|---|---|
| `courseId` | ∈ {01,02,05,08,09}，五课齐全 |
| `topbar`（`#shell-course-label`） | 与课程标题一致，不串课 |
| `ready` / `readyTimedOut` | `ready=true`；`readyTimedOut=false` |
| `canvas` | 画布尺寸非 0 |
| `hint` | 加载完成后不再停留在 lab.glb 加载文案 |

### readyMs 阈值（放宽说明）

- 环境：云主机 2 核 4G、swiftshader 软件渲染、29.9 MiB `lab.glb`；Wave 4 实测 `readyMs` 3660–4660ms。
- **硬阈值**：单课 `readyMs ≤ 90000ms`（runner `E2E_READY_TIMEOUT`，超时记 fail）。
- **不判据**：3–5s 内的波动不单独判失败；`readyMs` 偏慢只在 `summary` 记录分布，不与真机帧率手感混为一谈。
- 加载期 `phase='loading'`、`ready=false`；就绪后 `phase='ready'`。

## 3. `uceCheck`（02 静态工作点）

| 子字段 | pass 判据 |
|---|---|
| `verdict` | `pass`（`fail`/`error` 不通过；不再出现 `pending`） |
| `readings.B / C / E` | 均为 number；缺键记 fail 并在 error 列明缺键与现有键 |
| `readings.VCE = C − E` | ∈ [5.5, 6.5] V |
| `readings.VBE = B − E` | ∈ [0.55, 0.75] V |
| `readings.powered` | 非 `false`（未上电记 fail） |
| 参考值（bias=0.5） | B≈2.464、C≈8.096、E≈1.803 → VCE≈6.293、VBE≈0.661 |

> 电极键兼容别名 `KIT.B/KIT.C/KIT.E`、`q_B/q_C/q_E`；主键以 `B/C/E` 为准。05/09 为 `B1/C1/E1`、`B2/C2/E2`，本用例只覆盖 02。

## 3.5 `layout[]` 布局/可读性核对（L7-033 / T5-10）

每轮条目含 `label / viewport{vw,vh} / ok / failures[{check,detail}] / regions`。判据：

| check | pass 判据 |
|---|---|
| overlap | 指定区域对相交面积 ≤4px²；chip 顶部在 topbar 底部之下；status 隐藏时跳过 |
| viewport | 区域 `x≥0、y≥0、right≤vw+1、bottom≤vh+1` |
| size | guide/chip 高度 ≥120px、宽度 ≥260px |
| panel | guide/chip 面板底色 alpha ≥0.85；`backdropFilter` 含 `blur` |
| contrast | guide title/why/observe、chip feedback 对比度 ≥4.5（底色叠加 #0a0f16）；失败带元素文本与颜色值 |
| button | 按钮 `scrollWidth≤clientWidth+1`、`scrollHeight≤clientHeight+2`、高度 ≥32、两两不重叠；chip 按钮文字完整在 rect 内；`#shell-hint` 不横向溢出 |

视口矩阵：smoke 五课 1600×1000；另 1366×768 打开 `?lab=01`；chipFlow 开始前 1600×1000。失败截图 `shots/layout-<label>-<vw>x<vh>.png`。

## 4. `chipFlow[]` 逐步核对

| 步 | 操作 | 期望 phase/state / 码 |
|---|---|---|
| CHIP-01 | 点「查看芯片」 | phase=`inspect` |
| CHIP-02 | 点「IC 夹夹持」 | phase ∈ [`clamped`,`aligning`]（clamp 直达 aligning） |
| CHIP-03 | `setRotationDeg(0)` | phase=`aligning`，rotationDeg≈0°（±1°） |
| CHIP-04 | 点「入座」 | state=`loose` |
| CHIP-05 | 点「压紧」 | phase/state=`seated`，`chipStatus.ok===true` |
| CHIP-06 | 点「拔出芯片」 | phase=`tray`，state=`empty` |
| CHIP-07 | 查看→夹持→`setRotationDeg(180)`→入座 | state=`reversed`，码 `chip_reversed`；07b 拔出恢复 tray/empty |
| CHIP-08 | 查看→夹持→`setRotationDeg(60)`→入座 | state=`misaligned`，码 `chip_misaligned`；08b 拔出恢复 |
| CHIP-09 | 查看→夹持→`setRotationDeg(0)`→入座 | state=`loose` |
| CHIP-10 | 压紧→seated→点「更换芯片」 | phase=`tray`，state=`empty`（更换芯片仅 seated 可用） |
| CHIP-11 | 查看→inspect→Esc | phase=`tray` |
| CHIP-12 | 点「查看芯片」 | phase=`inspect`；重进 `?lab=08` 探针/持久态可读 |

- 每步 `state.phase/state/rotationDeg/held` 可读；`hasController=true`。
- 按钮严格匹配：runner 找不到按钮记 fail，错误信息含期望文案 + 当前 hint + 按钮列表。
- `setRotationDeg` 缺失（SceneApp 转发钩子未落地）：该步记 fail，不回写快照 rotationDeg。

## 5. 采集项归类

| 数组 | 处理 | 计入失败？ |
|---|---|---|
| `navigatedAborted[]` | 切课导航卸载导致的 `ERR_ABORTED`（Wave 4 ×2） | 否，expected |
| `requestFailed[]` | 其余 `requestfailed`（含非导航取消的网络错误） | 是 |
| `badResponses[]` | HTTP 4xx/5xx，含 URL、status、resourceType | 是；404 必须为 0 |
| `pageErrors[]` | 未捕获 JS 异常 | 是，必须为 0 |
| `console[]` | 仅记录；`console.warn/error` 人工复核是否对应已知降级（Mock 适配器、解码器回退） | 视情况 |

## 6. 逐项结论模板（回传后填写）

| 检查项 | 期望 | 实际（result.json 字段/值） | 结论 | 关联 ID |
|---|---|---|---|---|
| smoke 五课直达 | 5/5、ready=true、无超时 |  |  | L7-017、L7-026、L7-029 |
| chipFlow 12 步 + 恢复 | 14/14 断言通过 |  |  | L7-001、L7-029 |
| layout 布局/可读性 | 7/7 轮 `ok=true`（不重叠/视口内/底色+blur/WCAG≥4.5/按钮不溢出） |  |  | L7-033、L7-034 |
| 02 UCE | verdict=pass，VCE/VBE 区间内 |  |  | L7-027 |
| 404 / badResponses | 0 |  |  | L7-031 |
| pageErrors / requestFailed | 0 |  |  | L7-020、L7-021、L7-022 |
| readyMs 分布 | ≤90s/课；记录偏慢项 |  |  | L7-026 |
| 截图 | shots/ 五课 + 芯片各步 + 02 UCE |  |  | L7-011 |

## 7. 已知降级（不直接判 fail，需在结论注明）

- 仿真客户端初始化失败回退 Mock 适配器（`console.warn`，simClient.ts:183）；此时读数为占位，uceCheck 不会 pass。
- 压缩 GLB 解码器/器材加载失败回退占位几何；失败项记入 `__lab.failedAssets`。
- `lab.glb ERR_ABORTED` 仅在切课导航时为预期；首次直达或加载中出现则记失败。
