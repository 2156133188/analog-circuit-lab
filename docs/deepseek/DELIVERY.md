# DELIVERY · 交付使用说明（最终用户 / 评审版）

> 面向对象：最终用户、课程评审，非开发者也能照做。
> 应用：`apps/lab-next` 模拟电子技术实验室重写版，纯前端静态应用——**不需要 API Key、不需要后端服务、不需要联网**（除首次安装 npm 依赖外）。
> 五门实验：01 常用电子仪器的使用、02 单级共射放大电路、05 差分放大电路、08 运算放大电路的线性应用、09 RC 正弦波振荡电路。
> 详细验收口径与未决项见 [`FINAL_ACCEPTANCE.md`](FINAL_ACCEPTANCE.md)；各课操作规范见 [`sop/`](sop/)。

---

## A. 本地预览

### A.1 前置条件

- **Node.js 22 LTS**（或更高），自带 npm；安装后在终端执行 `node -v` 应显示 `v22.x`。
- 浏览器：Chrome / Edge / Firefox 近期版本，需支持 **WebGL 2**。
- 推荐屏幕分辨率 **1600×1000**；1366×768 为补测视口，窄屏下引导面板与读数卡会折叠适配（按钮不换行溢出）。

### A.1b 方式零：一键预览脚本（最省事，仓库根目录执行）

> 脚本会检查 Node/npm → 缺依赖自动 `npm install` → `npm run build` → 启动 `npm run preview` 并打印访问地址；详见 [`tools/README.md`](../../tools/README.md)。

**Windows（PowerShell）**

```powershell
pwsh -NoProfile -ExecutionPolicy Bypass -File tools/preview-lab-next.ps1
# 可选：-Port 4180   -Install（强制重装依赖）   -NoBuild（复用已有 dist/）
```

**macOS / Linux（bash）**

```bash
bash tools/preview-lab-next.sh            # 默认端口 4173
bash tools/preview-lab-next.sh 4180 --install --no-build
```

启动后打开终端打印的 `http://127.0.0.1:<端口>/`；按 `Ctrl+C` 停止。若系统拦截脚本执行，按提示使用 `pwsh -ExecutionPolicy Bypass -File ...`。不想用脚本则按下面 A.2 / A.3 手动执行。

### A.2 方式一：开发模式（推荐，改动后即时刷新）

1. 打开终端，进入应用目录：

   **Windows PowerShell**

   ```powershell
   cd apps\lab-next
   npm install
   npm run dev
   ```

   **macOS / Linux（bash/zsh）**

   ```bash
   cd apps/lab-next
   npm install
   npm run dev
   ```

2. 终端打印本地地址后，用浏览器打开：

   - 默认地址 **`http://localhost:5193`**（Vite 配置端口 `5193`；若端口被占用，Vite 会自动顺延到下一个空闲端口，以终端实际打印的地址为准）。
   - 课程直达：`http://localhost:5193/?lab=02`（编号替换为 01/02/05/08/09）。

### A.3 方式二：先构建再预览（贴近离线发布产物）

1. 构建静态产物：

   ```powershell
   # Windows PowerShell
   cd apps\lab-next
   npm install
   npm run build
   ```

   ```bash
   # macOS / Linux
   cd apps/lab-next
   npm install
   npm run build
   ```

2. 预览构建产物：

   ```powershell
   npm run preview
   ```

   预览地址默认 **`http://localhost:4173`**（Vite preview 默认端口；被占用时顺延，以终端打印为准）。

### A.4 首次加载说明

- 首次进入需下载场景模型 `lab.glb`（约 **19.89 MB**）及若干器材/套件/芯片 GLB，加载时间取决于磁盘与网络；加载期间页面显示「正在加载…」。
- 等待画面稳定、控制台探针 `window.__lab.ready === true`（或出现 `lab:ready` 事件）后再开始操作；加载失败的可选器材会记入 `failedAssets` 并保留占位场景，不静默崩溃。
- 实验记录（报告草稿）保存在当前浏览器的 localStorage 中；清除浏览器数据会一并清除草稿。

---

## B. 在线 / 静态托管（可选）

> 当前仓库**尚未配置** GitHub Pages 或其他线上域名，本节不提供已上线 URL。

- 应用构建后产物在 `apps/lab-next/dist/`，为相对路径资源（Vite `base: './'`），可部署到任意静态托管：对象存储、GitHub Pages、Nginx 静态目录、离线安装包均可。
- 部署要点：
  - 把 `dist/` 目录内容作为静态站点根目录发布即可；相对路径 `./` 不依赖固定站点根路径。
  - 单页应用只有一个入口 `index.html`；当前未配置历史路由，直接访问 `/?lab=02` 形式的查询参数即可直达课程。
  - 托管侧需允许 `.glb`、`.json`、`.html`、`.js`、`.css` 正确的 MIME 类型；`glb` 缺失时按 §D 排查。
- 若后续启用 GitHub Pages：在仓库设置中选择 `apps/lab-next/dist` 对应的发布分支/目录即可；`base: './'` 下无需改 Vite 配置。

---

## C. 功能地图

| 区域 | 内容 |
|---|---|
| 封面 / 选课 | 五课入口；按编号进入对应实验；可通过 `?lab=<编号>` 直达 |
| 3D 工位 | 实训板、信号源（AFG）、示波器、万用表、毫伏表、直流电源轨；鼠标/触屏完成接线、档位调节与读数 |
| 引导面板 | 按实验阶段给出目的、接线/调节步骤、现象与读数判断；引导可逐段推进 |
| HUD 读数 | 示波器两路波形、仪器读数卡；读数随仿真求解实时刷新 |
| 芯片装配（08） | 查看芯片 → IC 夹夹持 → 对准方向 → 入座 → 压紧；支持反插/偏位/松动识别与拔出、换芯片、放回托盘 |
| 报告与评分 | 按课程记录填写数值/文本；数值格按容差判分、文本格判非空；达标比例 ≥70% 判通过；草稿存浏览器 |
| 课程依据 | 各课电子讲义、记录表与判据口径见 `apps/lab-next/public/assets/docs/<编号>/` 与 `docs/deepseek/sop/` |

---

## D. 常见问题（FAQ）

**Q：打开后 3D 画面黑屏/白屏，或提示 WebGL 不可用？**
- 确认浏览器开启了硬件加速；更新到近期版本；独立显卡驱动升级后重试。WebGL 2 不可用时无法显示 3D 工位。

**Q：画面卡在「正在加载…」，或某器材不显示？**
- 模型体积较大（`lab.glb` 约 19.89 MB），首次加载需等待；刷新重试。
- 按 F12 打开控制台查看 `failedAssets`：缺失的可选器材会列在这里；核心场景 `lab.glb` 失败时保留占位场景。
- 静态托管部署后出现 404：检查 `assets/` 目录是否随 `dist/` 完整发布、`.glb` MIME 是否正确。

**Q：页面显示旧版本 / 样式错乱？**
- 硬刷新：Windows/Linux 按 `Ctrl+F5`，macOS 按 `Cmd+Shift+R`；仍异常则清除站点缓存后重进。

**Q：报告填错了，记录保存在哪里？**
- 保存在当前浏览器 localStorage；换浏览器、清缓存或隐私模式打开不会保留。

**Q：端口 5193 / 4173 被占用怎么办？**
- 关闭占用端口的程序，或直接使用 Vite 顺延打印的新端口；终端会明确提示实际访问地址。

**Q：需要联网登录、付费或填 API Key 吗？**
- 不需要。应用为本地纯前端；仿真与判分在浏览器内完成。

---

## E. 验收命令速查（开发者）

> 在仓库根目录或 `apps/lab-next` 下执行；完整门禁矩阵见 [`FINAL_ACCEPTANCE.md` §②](FINAL_ACCEPTANCE.md)。

| 目的 | 命令 | 位置 |
|---|---|---|
| 安装依赖 | `npm install` | `apps/lab-next` |
| 一键预览（构建+预览） | `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/preview-lab-next.ps1` / `bash tools/preview-lab-next.sh` | 仓库根 |
| 一键自检（tsc+ui+sim+props） | `pwsh -NoProfile -ExecutionPolicy Bypass -File tools/check-lab-next.ps1` | 仓库根 |
| 启动开发预览 | `npm run dev`（默认 `http://localhost:5193`） | `apps/lab-next` |
| 类型检查 + 构建 | `npm run build`（`tsc --noEmit && vite build`，产物 `dist/`） | `apps/lab-next` |
| 预览构建产物 | `npm run preview`（默认 `http://localhost:4173`） | `apps/lab-next` |
| 旧版模拟回归 | `npm run check:analog` | 仓库根 |
| sim 测试 | `node apps/lab-next/tests/sim/build.mjs` → `node --test apps/lab-next/tests/sim/dist/*.test.js` | 仓库根 |
| ui 测试 | `node apps/lab-next/tests/ui/run-tests.mjs` | 仓库根 |
| E2E（含 smoke/chipFlow/layout/UCE） | `node apps/lab-next/tests/e2e/run-e2e.mjs --server preview`（软件渲染云端建议 `E2E_READY_TIMEOUT=240000`） | 仓库根 |

---

## F. 给评审的 5 分钟走查路径

1. **0:00–0:30** 首页打开，等待模型加载完成（`__lab.ready` 置真），确认五课入口可见、无叠层溢出。
2. **0:30–1:30** 进入 `02 单级共射放大`：按引导接 ±12 V 与地、关信号源，万用表测 B/C/E 对地，观察静态判据（VCE≈6.293 V、VBE≈0.661 V 量级）。
3. **1:30–2:30** 接信号源与双通道示波器，输入小信号，观察两路波形反相、不失真；在报告中填一组 Ui/Uo 并提交评分，看达标比例与判分反馈。
4. **2:30–3:45** 进入 `08 运放线性应用`：走完芯片查看 → 夹持 → 对准 → 入座 → 压紧；再试一次反插，观察故障码与读数反馈，随后拔出放回托盘。
5. **3:45–4:30** 切到 `09 RC 振荡`：观察起振波形与标称频率口径（Wien 标称 994.7 Hz），查看反馈系数记录行。
6. **4:30–5:00** 返回封面；如控制台无报错、五课标题正确、芯片流程可恢复，即完成走查。遗留模型局限（08 积分 RC 未标定、09 极限环、B2 实物待测）见 `FINAL_ACCEPTANCE.md` §⑤。
