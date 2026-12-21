#requires -Version 5.1
<#
.SYNOPSIS
  本地一键预览 lab-next（3A 模电实验室重写版）。

.DESCRIPTION
  进入 apps/lab-next，按需安装依赖、构建，然后用 vite preview 起本地静态预览。
  本脚本只做本地预览入口：不启动 Playwright/E2E，不触发 Blender；全量构建约定在云主机执行。

.PARAMETER Port
  预览端口，默认 4173。

.PARAMETER Install
  强制重新安装依赖（node_modules 缺失时会自动安装，无需指定本开关）。

.PARAMETER NoBuild
  复用已有 dist/，跳过 npm run build；dist/index.html 缺失时回退到构建并提示。

.EXAMPLE
  pwsh -NoProfile -ExecutionPolicy Bypass -File tools/preview-lab-next.ps1
  pwsh -NoProfile -ExecutionPolicy Bypass -File tools/preview-lab-next.ps1 -Port 4180 -NoBuild
#>
[CmdletBinding()]
param(
  [int]$Port = 4173,
  [switch]$Install,
  [switch]$NoBuild
)

$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path -Parent $PSScriptRoot
$appDir = Join-Path $repoRoot 'apps\lab-next'

function Write-Step([string]$Message) { Write-Host "==> $Message" -ForegroundColor Cyan }
function Write-Ok([string]$Message)   { Write-Host "    $Message" -ForegroundColor Green }
function Warn([string]$Message)       { Write-Host "    提示: $Message" -ForegroundColor Yellow }

# 1. 环境检查：node / npm
Write-Step '检查 Node.js / npm 环境'
foreach ($cmd in @('node', 'npm')) {
  if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) {
    Write-Host ""
    Write-Host "错误: 未在 PATH 中找到 $cmd。请先安装 Node.js 20+（云端验收口径为 Node 22 / npm 10）。" -ForegroundColor Red
    Write-Host "      安装后重开终端，再执行本脚本。" -ForegroundColor Red
    exit 1
  }
}
$nodeVer = (& node -v).Trim()
$npmVer  = (& npm -v).Trim()
Write-Ok "node $nodeVer / npm $npmVer"
if ($nodeVer -notmatch '^v(2[0-9]|[3-9][0-9])\.') {
  Warn "Node 版本建议 20+；云端验收口径 v22.x，当前 $nodeVer"
}

if (-not (Test-Path -LiteralPath $appDir)) {
  Write-Host "错误: 未找到应用目录 $appDir" -ForegroundColor Red
  exit 1
}
Set-Location -LiteralPath $appDir

# 2. 依赖
$nodeModules = Join-Path $appDir 'node_modules'
if ($Install -or -not (Test-Path -LiteralPath $nodeModules)) {
  Write-Step '安装依赖 (npm install)'
  & npm install
  if ($LASTEXITCODE -ne 0) {
    Write-Host "错误: npm install 失败（exit $LASTEXITCODE）。" -ForegroundColor Red
    Write-Host "      可手动进入 apps/lab-next 执行 npm install 后重试。" -ForegroundColor Red
    exit 1
  }
  Write-Ok '依赖安装完成'
} else {
  Write-Ok 'node_modules 已存在（跳过安装；加 -Install 可强制重装）'
}

# 3. 构建（除非 -NoBuild 且 dist 就绪）
$distIndex = Join-Path $appDir 'dist\index.html'
if ($NoBuild) {
  if (Test-Path -LiteralPath $distIndex) {
    Write-Ok '复用已有 dist/（-NoBuild）'
  } else {
    Warn '-NoBuild 但 dist/index.html 缺失，回退到构建'
    $NoBuild = $false
  }
}
if (-not $NoBuild) {
  Write-Step '构建应用 (npm run build)'
  & npm run build
  if ($LASTEXITCODE -ne 0) {
    Write-Host "错误: 构建失败（exit $LASTEXITCODE）。请查看上方 tsc / vite 输出。" -ForegroundColor Red
    exit 1
  }
  Write-Ok '构建完成'
}

# 4. 启动 preview
$url = "http://127.0.0.1:$Port/"
Write-Step '启动本地预览'
Write-Host ""
Write-Host "  预览地址: $url" -ForegroundColor Green
Write-Host "  最佳分辨率: 1600×1000（大屏）；1366×768 已适配" -ForegroundColor Gray
Write-Host "  页面就绪标志: window.__lab.ready === true（首帧加载完成后再操作）" -ForegroundColor Gray
Write-Host "  停止服务: 在本窗口按 Ctrl+C" -ForegroundColor Gray
Write-Host ""

& npm run preview -- --host 127.0.0.1 --port $Port
$code = $LASTEXITCODE
if ($code -ne 0) {
  Write-Host "错误: preview 退出码 $code（端口 $Port 可能被占用，可用 -Port 换端口）。" -ForegroundColor Red
  Write-Host "      若被执行策略拦截，请用: pwsh -ExecutionPolicy Bypass -File tools/preview-lab-next.ps1" -ForegroundColor Red
  exit $code
}
exit 0
