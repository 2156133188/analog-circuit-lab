#!/usr/bin/env bash
# 本地一键预览 lab-next（3A 模电实验室重写版）。
# 用法:
#   bash tools/preview-lab-next.sh [port] [--install] [--no-build]
#   例: bash tools/preview-lab-next.sh 4180 --no-build
# 只做本地预览入口：不启动 Playwright/E2E，不触发 Blender；全量构建约定在云主机执行。

set -euo pipefail

PORT=4173
INSTALL=0
NO_BUILD=0

for arg in "$@"; do
  case "$arg" in
    --install)   INSTALL=1 ;;
    --no-build)  NO_BUILD=1 ;;
    --)          break ;;
    *)
      if [[ "$arg" =~ ^[0-9]+$ ]]; then
        PORT="$arg"
      else
        echo "未知参数: $arg" >&2
        exit 1
      fi
      ;;
  esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
APP_DIR="$REPO_ROOT/apps/lab-next"

command -v node >/dev/null 2>&1 || { echo "错误: 未找到 node，请安装 Node.js 20+（云端验收口径 v22.x）。" >&2; exit 1; }
command -v npm  >/dev/null 2>&1 || { echo "错误: 未找到 npm。" >&2; exit 1; }
echo "==> node $(node -v) / npm $(npm -v)"

cd "$APP_DIR"

if [[ "$INSTALL" -eq 1 || ! -d node_modules ]]; then
  echo "==> 安装依赖 (npm install)"
  npm install
else
  echo "==> node_modules 已存在（跳过安装；--install 强制重装）"
fi

if [[ "$NO_BUILD" -eq 1 && -f dist/index.html ]]; then
  echo "==> 复用已有 dist/（--no-build）"
else
  if [[ "$NO_BUILD" -eq 1 ]]; then
    echo "提示: --no-build 但 dist/index.html 缺失，回退到构建" >&2
  fi
  echo "==> 构建应用 (npm run build)"
  npm run build
fi

echo
echo "  预览地址: http://127.0.0.1:$PORT/"
echo "  最佳分辨率: 1600×1000（大屏）；1366×768 已适配"
echo "  页面就绪标志: window.__lab.ready === true（首帧加载完成后再操作）"
echo "  停止服务: Ctrl+C"
echo

exec npm run preview -- --host 127.0.0.1 --port "$PORT"
