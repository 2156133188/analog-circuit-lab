# tools/ 脚本说明

本目录为交付辅助脚本。预览/自检脚本只做本地入口与校验，不改动 `apps/lab-next/src` 核心源码；
不启动 Playwright/E2E，不触发 Blender。全量 `vite build` 与浏览器验收按约定在云主机执行
（口径见 `docs/deepseek/qa/CLOUD_VERIFY.md`）。

## 本地预览入口

### `preview-lab-next.ps1`（Windows，PowerShell 5.1 / 7 兼容）

```powershell
# 仓库根目录下执行
pwsh -NoProfile -ExecutionPolicy Bypass -File tools/preview-lab-next.ps1
# 可选参数：
#   -Port <int>   预览端口，默认 4173
#   -Install      强制重装依赖（node_modules 缺失时会自动安装，无需指定本开关）
#   -NoBuild      复用已有 dist/，跳过 npm run build（dist/index.html 缺失时自动回退构建）
```

流程：检查 node/npm → 进入 `apps/lab-next` → 缺依赖则 `npm install` → `npm run build`
（除非 `-NoBuild` 且 dist 就绪）→ `npm run preview -- --host 127.0.0.1 --port <Port>`。
启动后打印可访问地址 `http://127.0.0.1:<port>/`；大屏 1600×1000 最佳，1366×768 已适配；
页面就绪标志为 `window.__lab.ready === true`。被执行策略拦截时，用上面的
`pwsh -ExecutionPolicy Bypass -File ...` 形式启动。

### `preview-lab-next.sh`（Linux / macOS / Git Bash 等价）

```bash
# 仓库根目录下执行
bash tools/preview-lab-next.sh [port] [--install] [--no-build]
# 例：bash tools/preview-lab-next.sh 4180 --no-build
```

流程与 PowerShell 版一致。注意：Windows 仓库不要求 `chmod +x`；该脚本未在本机 bash 实跑，
仅逐行核对，逻辑与 `preview-lab-next.ps1` 对齐。

## 交付前自检

### `check-lab-next.ps1`（串行，不并发、不碰 Blender、不启动浏览器）

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File tools/check-lab-next.ps1
```

执行步骤（命令口径对齐 `CLOUD_VERIFY.md` §4.3–4.5）：

1. `tsc --noEmit`：`node .\node_modules\typescript\bin\tsc --noEmit -p tsconfig.json`（在 `apps/lab-next` 内执行；tsconfig include 仅覆盖 Lane 3 主权目录）。
2. ui 测试：`node apps/lab-next/tests/ui/run-tests.mjs`（esbuild 打包后 `node --test`，cwd=仓库根）。
3. sim 构建：`node apps/lab-next/tests/sim/build.mjs`。
4. sim 测试：展开 `tests/sim/dist/*.test.js` 显式文件列表传给 `node --test`。
5. props 校验：`node apps/lab-next/tests/sim/build-validate.mjs`，再执行 `tests/sim/dist/validate-props.mjs`。

每步记录退出码，结尾打印 PASS/FAIL 汇总表；全部通过 exit 0，任一步失败 exit 1。

> 说明：ui/sim/props 测试以仓库根目录为进程工作目录（部分用例用 `process.cwd()` 拼资产路径）；
> tsc 步骤按约定进入 `apps/lab-next`。若 `tests/sim/dist` 正被其它 lane 并发改动，先不要本地重跑
> sim 构建，避免互相清写产物；以云端复跑结果为准。

## 环境要求

- Node.js 20+（云端验收口径 v22.x / npm 10.x）。
- 依赖：`apps/lab-next` 的 `node_modules`（three、vite、typescript、@types）；esbuild 在仓库根 `node_modules`。
- 缺依赖时用预览脚本 `-Install`，或在 `apps/lab-next` 手动 `npm install`。

## 其它既有脚本（Wave 1 基线 / Blender 锁）

- `tools/qa/`：`check-resources.mjs`、`check-old-untouched.mjs`、`probe-lab-next.mjs`、`perf-baseline.mjs`、`run-baseline.ps1`、`e2e-driver/`。
- `tools/blender-lock.ps1`：Lane 5/6 共享 Blender 单实例锁（Acquire/Release/Status）。
- `tools/resource-guard.ps1`：资源门禁预检。
