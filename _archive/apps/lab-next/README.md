# lab-next · 3A 模电实验室重写版

应用骨架与 3D 交互（Lane 3 / app）：React + TypeScript + Vite + Three.js，零后端、本地优先。
五课直达（`?lab=01/02/05/08/09`）、实验台 3D 场景、芯片拆装流程、报告草稿与评分。

## 环境

- Node.js 20+（云端验收口径 v22.x / npm 10.x）。
- 首次进入目录：`npm install`。

## 常用命令

| 命令 | 说明 |
|---|---|
| `npm run dev` | 本地开发服务器（vite，端口 5193，`host: true`）。 |
| `npm run build` | `tsc --noEmit && vite build`，产出 `dist/`。 |
| `npm run preview` | 预览已构建的 `dist/`（可配合 `--host 127.0.0.1 --port <Port>`）。 |
| `npm run manifest` | 重新生成资源清单（`src/core/build-manifest.mjs`）。 |

本地一键预览入口（Windows）：仓库根目录执行
`pwsh -NoProfile -ExecutionPolicy Bypass -File tools/preview-lab-next.ps1`；
Linux/macOS：`bash tools/preview-lab-next.sh`。参数与自检说明见仓库根 `tools/README.md`。

## 目录结构

```
apps/lab-next/
├── index.html
├── package.json / tsconfig.json / vite.config.ts
├── src/
│   ├── core/        # 清单、状态、编排
│   ├── course/      # 五课契约与评分（Lane 4）
│   ├── interaction/ # 手势、指针、芯片交互
│   ├── scene/       # 3D 场景装配、props 阶段
│   ├── shell/       # HUD 面板与 UI 控制器
│   ├── sim/         # 仿真内核与 Worker 回退（Lane 2）
│   ├── state/       # 持久化与状态管理
│   └── ui/          # 通用 UI 组件
├── public/assets/
│   ├── lab/         # lab.glb、anchors.json、textures/、props/ 场景资产
│   ├── docs/       # 五课讲义/报告页 HTML/SVG 与 index.json
│   └── props/       # 器材 props 清单与 GLB
└── tests/
    ├── ui/          # ui 用例（run-tests.mjs 跨平台 runner）
    ├── sim/         # 仿真用例（build.mjs 打包到 dist，node --test）
    └── e2e/         # Playwright E2E（云端执行，本地不跑浏览器）
```

## 场景资产

- `public/assets/lab/lab.glb`：程序化构建的实验室场景网格，当前 19,889,424 字节（约 18.97 MiB）。
- `anchors.json`：器材/座位/芯片槽位锚点定义（坐标系统与转换口径见文件元数据）。
- 场景与资产口径、体积诊断、成片记录见 `docs/deepseek/team/scene.md`。

## 验收与已知限制

- 本地 Windows 不跑浏览器 / Playwright / 全量构建 / Blender；这些在云主机单并发执行，
  命令口径与通过判据见 `docs/deepseek/qa/CLOUD_VERIFY.md`。
- 交付清单、已知问题与回传结果见 `docs/deepseek/DELIVERY.md`（由 Lane 1 维护）。
- 交付前自检：仓库根目录 `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/check-lab-next.ps1`。
