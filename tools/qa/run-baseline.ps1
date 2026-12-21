# Lane 7 QA · 基线脚本一键运行
# 用法：pwsh -File tools/qa/run-baseline.ps1 [-Build] [-NoShot]
# 产物：docs/deepseek/qa/baseline/ 下各脚本日志与 perf-baseline.json、screenshots/。
[CmdletBinding()]
param(
  [switch]$Build,
  [switch]$NoShot
)

$ErrorActionPreference = 'Continue'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$repo = Resolve-Path (Join-Path $here '..\..')
$base = Join-Path $repo 'docs\deepseek\qa\baseline'
New-Item -ItemType Directory -Force $base | Out-Null

$results = @()

function Invoke-QaScript {
  param([string]$Name, [string[]]$NodeArgs)
  Write-Host "=== $Name ==="
  $log = Join-Path $base "$Name.log"
  $nodeArgs = @($NodeArgs)
  if ($Build -and $Name -eq 'probe-lab-next') { $nodeArgs += '--build' }
  if ($NoShot -and $Name -eq 'perf-baseline') { $nodeArgs += '--no-shot' }
  & node @nodeArgs 2>&1 | Tee-Object -FilePath $log
  $code = $LASTEXITCODE
  Add-Content -Path $log -Value "`nexit=$code"
  $results += [pscustomobject]@{ Name = $Name; Exit = $code }
  Write-Host "--- $Name exit=$code ---`n"
}

Invoke-QaScript 'check-resources'  @('tools/qa/check-resources.mjs')
Invoke-QaScript 'check-old-untouched' @('tools/qa/check-old-untouched.mjs')
Invoke-QaScript 'probe-lab-next'   @('tools/qa/probe-lab-next.mjs')
Invoke-QaScript 'perf-baseline'    @('tools/qa/perf-baseline.mjs')

Write-Host '=== 基线汇总 ==='
$results | Format-Table -AutoSize
$failed = $results | Where-Object { $_.Exit -ne 0 }
if ($failed) { exit 1 } else { exit 0 }
