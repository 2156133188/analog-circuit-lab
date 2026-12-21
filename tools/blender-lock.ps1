param(
  [Parameter(Mandatory = $true)][ValidateSet('Acquire', 'Release', 'Status')]$Action,
  [string]$Owner = 'blender',
  [int]$StaleMin = 10
)

# Shared single-Blender lock for Lane 5 (scene) and Lane 6 (props).
# Usage:
#   pwsh -NoProfile -ExecutionPolicy Bypass -File tools/blender-lock.ps1 -Action Acquire -Owner lane6
#   pwsh -NoProfile -ExecutionPolicy Bypass -File tools/blender-lock.ps1 -Action Release -Owner lane6
#   pwsh -NoProfile -ExecutionPolicy Bypass -File tools/blender-lock.ps1 -Action Status
# Acquire exits 0 when the lock was obtained, 2 when another live owner holds it.
# Release exits 0 when released or already absent, 3 when another owner holds it (do not delete).

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$lockDir = Join-Path $repo 'docs\deepseek\team'
$lockFile = Join-Path $lockDir 'blender.lock'
$liveBlender = @(Get-Process -Name blender -ErrorAction SilentlyContinue).Count

function Get-LockInfo {
  if (-not (Test-Path -LiteralPath $lockFile)) { return $null }
  $raw = (Get-Content -LiteralPath $lockFile -Raw -ErrorAction SilentlyContinue)
  if (-not $raw) { return [pscustomobject]@{ Raw = ''; Owner = ''; Time = [datetime]::MinValue } }
  $line = ($raw -split "`r?`n")[0].Trim()
  $parts = $line -split '\|', 2
  $ownerName = if ($parts.Count -ge 1) { $parts[0] } else { '' }
  $ts = [datetime]::MinValue
  if ($parts.Count -ge 2) { [void][datetime]::TryParse($parts[1], [ref]$ts) }
  [pscustomobject]@{ Raw = $line; Owner = $ownerName; Time = $ts }
}

switch ($Action) {
  'Status' {
    $info = Get-LockInfo
    if ($null -eq $info) { "lock: FREE  blender_procs=$liveBlender" }
    else {
      $age = [math]::Round(((Get-Date) - $info.Time).TotalMinutes, 1)
      "lock: HELD owner=$($info.Owner) at=$($info.Time.ToString('HH:mm:ss')) age_min=$age blender_procs=$liveBlender"
    }
    exit 0
  }
  'Acquire' {
    if (Test-Path -LiteralPath $lockFile) {
      $info = Get-LockInfo
      $ageMin = if ($info.Time -eq [datetime]::MinValue) { 999 } else { ((Get-Date) - $info.Time).TotalMinutes }
      if ($info.Owner -eq $Owner) {
        "lock already held by $Owner (age $([math]::Round($ageMin,1)) min); reusing"
        exit 0
      }
      if ($ageMin -ge $StaleMin -and $liveBlender -eq 0) {
        "stale lock from $($info.Owner) (age $([math]::Round($ageMin,1)) min, no blender) -> taking over"
      } else {
        "LOCK BUSY owner=$($info.Owner) age=$([math]::Round($ageMin,1))min blender_procs=$liveBlender; retry later (do NOT start Blender)"
        exit 2
      }
    }
    if ($liveBlender -gt 0) {
      "LOCK BUSY: $liveBlender blender.exe running without lock; do NOT start another"
      exit 2
    }
    Set-Content -LiteralPath $lockFile -Value ("$Owner|" + (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')) -Encoding utf8
    "LOCK ACQUIRED by $Owner"
    exit 0
  }
  'Release' {
    if (-not (Test-Path -LiteralPath $lockFile)) { "lock absent; nothing to release"; exit 0 }
    $info = Get-LockInfo
    if ($info.Owner -ne $Owner) { "LOCK held by $($info.Owner); $Owner cannot release"; exit 3 }
    if ($liveBlender -gt 0) { "WARNING: $liveBlender blender.exe still running; not releasing (wait for exit)"; exit 3 }
    Remove-Item -LiteralPath $lockFile -Force
    "LOCK RELEASED by $Owner"
    exit 0
  }
}