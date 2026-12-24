# E2E 验收目录（Lane 7 qa）

## 目录内容

- `chip-flow.e2e.spec.md`：五课直达 smoke（SMOKE-01…05）+ 芯片 CHIP-01…12 用例规格 + 02 UCE 校验 + 矩阵 C1–C8 映射（对应 L7-001、L7-027）。
- `run-e2e.mjs`：可执行云端 runner（Playwright 1.66 + chromium），产出 `docs/deepseek/qa/cloud-runs/<日期>/`。
- 后续：`lab-flow.e2e.spec.md`（五课引导/自由/记录/报告/复核全链路）。

## 运行方式（仅云主机，本地 Windows 不跑）

> 资源策略见 `docs/deepseek/team/RESOURCE_POLICY.md`：本机禁用 Playwright/Edge/Chrome 自动化、E2E、截图、dev/preview 与全量构建。

1. 打包与环境前置见 `docs/deepseek/qa/CLOUD_VERIFY.md`（`npm ci` → `npm run build`）。
2. 仓库根执行：

```bash
node apps/lab-next/tests/e2e/run-e2e.mjs --server preview
# 或 dist 缺失时：
node apps/lab-next/tests/e2e/run-e2e.mjs --server dev
```

3. 产物：`docs/deepseek/qa/cloud-runs/<YYYY-MM-DD>/`（`result.json`、`shots/`、`server.log`）。

## 边界

- 本目录只放 qa 验收脚本与规格；产品代码归 Lane 3/4，仿真归 Lane 2，资产归 Lane 5/6。
- 不修改旧目录 `apps/lab3d`、`apps/lab2d`、`model-source`、`docs/` 原文件。
- 未在真实环境跑过的命令/结果，一律写「待云端验证」，不编造通过。
