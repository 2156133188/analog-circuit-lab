#requires -Version 5.1
<#
.SYNOPSIS
  lab-next 交付前一键自检（串行：类型检查 → ui 测试 → sim 构建/测试 → props 校验）。

.DESCRIPTION
  不并发、不碰 Blender、不启动浏览器/E2E。命令口径对齐 docs/deepseek/qa/CLOUD_VERIFY.md §4.3–4.5。
  全部通过 exit 0；任一步失败 exit 1 并打印 PASS/FAIL 汇总表。

  注意：ui/sim/props 测试以仓库根目录为进程工作目录（course-spec 等用 process.cwd() 拼资产路径）；
  tsc 步骤按约定进入 apps/lab-next 执行。

.EXAMPLE
  pwsh -NoProfile -ExecutionPolicy Bypass -File tools/check-lab-next.ps1
#>
[CmdletBinding()]
param()

$ErrorActionPreference = 'Continue'
$repoRoot = Split-Path -Parent $PSScriptRoot
$appDir = Join-Path $repoRoot 'apps\lab-next'

if (-not (Test-Path -LiteralPath $appDir)) {
  Write-Host "错误: 未找到应用目录 $appDir" -ForegroundColor Red
  exit 1
}

$nodeModules = Join-Path $appDir 'node_modules'
if (-not (Test-Path -LiteralPath $nodeModules)) {
  Write-Host "错误: 缺少 node_modules。请先在 apps/lab-next 执行 npm install，或运行 preview-lab-next.ps1 -Install。" -ForegroundColor Red
  exit 1
}

Set-Location -LiteralPath $repoRoot
$results = New-Object System.Collections.ArrayList

function Invoke-Step {
  param([string]$Name, [string[]]$Arguments)
  Write-Host ""
  Write-Host "=== $Name ===" -ForegroundColor Cyan
  $argList = @($Arguments)
  if ($argList.Count -eq 0) {
    & node
  } else {
    & node @argList
  }
  $code = $LASTEXITCODE
  $result = if ($code -eq 0) { 'PASS' } else { 'FAIL' }
  [void]$results.Add([pscustomobject]@{ Step = $Name; Exit = $code; Result = $result })
  Write-Host "--- $Name exit=$code ---"
}

# 1. 类型检查（tsc --noEmit；按约定进入 apps/lab-next；tsconfig include 仅覆盖 Lane 3 主权目录）
Push-Location -LiteralPath $appDir
& node .\node_modules\typescript\bin\tsc --noEmit -p tsconfig.json
$tscCode = $LASTEXITCODE
Pop-Location
$tscResult = if ($tscCode -eq 0) { 'PASS' } else { 'FAIL' }
[void]$results.Add([pscustomobject]@{ Step = 'tsc --noEmit'; Exit = $tscCode; Result = $tscResult })
Write-Host "--- tsc --noEmit exit=$tscCode ---"

# 2. ui 测试（esbuild 打包 tests/ui 下 .test.ts 到 _build，再 node --test，跨平台 runner；cwd=仓库根）
Invoke-Step 'ui tests' @('apps\lab-next\tests\ui\run-tests.mjs')

# 3. sim 构建（esbuild 打包 tests/sim 下 .test.ts 到 dist）
Invoke-Step 'sim build' @('apps\lab-next\tests\sim\build.mjs')

# 4. sim 测试（展开 dist/*.test.js，显式文件列表传给 node --test）
$simDistDir = Join-Path $appDir 'tests\sim\dist'
$simTests = @(Get-ChildItem -LiteralPath $simDistDir -Filter '*.test.js' -File -ErrorAction SilentlyContinue)
if ($simTests.Count -eq 0) {
  Write-Host '错误: tests/sim/dist 下没有 .test.js（sim build 未产出）。' -ForegroundColor Red
  [void]$results.Add([pscustomobject]@{ Step = 'sim tests'; Exit = 1; Result = 'FAIL' })
} else {
  Invoke-Step 'sim tests' $simTests.FullName
}

# 5. props ID 集合校验：打包 validate-props.ts，再执行产物
Invoke-Step 'props build-validate' @('apps\lab-next\tests\sim\build-validate.mjs')
$propsRunner = Join-Path $simDistDir 'validate-props.mjs'
if (Test-Path -LiteralPath $propsRunner) {
  Invoke-Step 'props validate' @('apps\lab-next\tests\sim\dist\validate-props.mjs')
} else {
  Write-Host '错误: 未产出 tests/sim/dist/validate-props.mjs。' -ForegroundColor Red
  [void]$results.Add([pscustomobject]@{ Step = 'props validate'; Exit = 1; Result = 'FAIL' })
}

Write-Host ""
Write-Host '=== 自检汇总 ===' -ForegroundColor Cyan
$results | Format-Table -AutoSize

$failed = @($results | Where-Object { $_.Exit -ne 0 })
if ($failed.Count -gt 0) {
  Write-Host "未通过: $($failed.Count) 项；请按上方输出修复后重跑。" -ForegroundColor Red
  exit 1
}
Write-Host '全部自检通过。' -ForegroundColor Green
exit 0
