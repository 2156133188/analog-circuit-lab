# sim 黄金测试

## 运行命令（仓库根目录）

```powershell
# 1. 用仓库根 node_modules 的 esbuild 把 TS 测试打包到 dist/
node apps/lab-next/tests/sim/build.mjs

# 2. Node 22 自带 runner 执行（三条测试：golden / chip / client）
node --test apps/lab-next/tests/sim/dist/*.test.js
```

要求：Node v22.23.2、npm 10.9.8；esbuild@0.28.2 位于仓库根 `node_modules`。

## 用例分组

- `golden.test.ts` — 复刻旧版 `apps/lab3d/game/check-analog-v2.mjs` 的五实验黄金用例与容差：
  01 毫伏表/二极管档、02 共射 Q 点与增益、05 差模/共模、08 六种运放组态、09 起振与阻容替换。
- `golden-values.test.ts` — Wave 2b 回填黄金值：02 RP1 扫描/三档增益/Ri/Ro、01 四频点、05 两尾支路静态与 CMRR、08 调零/积分、09 闭环与开环反馈。
- `chip.test.ts` — §6.5 芯片入座状态：seated / reversed / misaligned / loose / missing，含历史别名 inspecting/inserting 兼容与 Lane3 `state` 字段优先（08 µA741、02 V₁）。
- `client.test.ts` — `createSimClient` 同步回退、dispose 拒绝、Worker `onerror`/`onmessageerror`/挂起超时三类回退。
- `node-voltages.test.ts` — 读数链路契约：无表笔 DC 电极键不丢、表笔键写入、05/09 六电极键有限、01/08 无 NaN/Inf。
- `uce.test.ts` — 02  seated/故障态电极键与 VCE/VBE 区间断言。
- `reference-values.test.ts` — SOP 参考值固化：01/02/05/08/09 黄金值与容差；02 RC/RL 四档 |Av|、09 静态六格门、反馈六格 Ui/Uo/Uf/RFP。

非 runner 脚本（不参与 `node --test`）：

```powershell
node apps/lab-next/tests/sim/debug-old.mjs      # 旧 lab3d 内核基线对照
node apps/lab-next/tests/sim/build-validate.mjs  # sim 查表 ↔ props.json ID 集合校验
node apps/lab-next/tests/sim/build-debug.mjs     # 09/08/02/05 物理复核数值
node apps/lab-next/tests/sim/build-golden.mjs    # 黄金值回填实测（debug-golden.ts）
node apps/lab-next/tests/sim/build-w6.mjs        # Wave 6 真值测量（debug-w6.ts）
```

## 最近一次真实运行结果

12-22 云端基线（云主机 2 核 4G，分支 `deepseek/lab-rewrite@cacd74c`）：sim 测试 **49/49 pass（exit 0）**；props validate exit 0、missing=0。同次云端 `tsc --noEmit` 报 15 个类型错（14 个在 `src/sim/**`，Wave 4 已修；1 个归 Lane 3）。
Wave 6/L2-W6-1 本地复验（未跑 vite build / 浏览器）：`build.mjs` + `node --test` **67/67 pass、exit 0**（golden 20、golden-values 11、chip 12、client 6、uce 3、node-voltages 5、reference-values 10）；`build-validate.mjs` missing=0、extra-in-sim=0；`tsc --noEmit` exit 0。参考值与容差见 `docs/deepseek/team/sim.md` §2.6 / §2.7。

测试运行时在控制台打印 `sim 黄金用例数值对比表`（期望/实际/通过），完整数值表与
物理复核偏差见 `docs/deepseek/team/sim.md` 的 §2.1 / §2.2。

## 频率字段约定（09）

- `oscFreqHz`：对外展示的 Wien 解析标称频率（教学读数 / SOP / QA 断言用本字段）。
- `oscDetectedHz`：瞬态零交叉原始检测值，仅供调试研发，不进 UI/SOP/QA。
