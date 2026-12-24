param(
    [switch]$Preflight,
    [switch]$Watch,
    [switch]$KillOnBreach,
    [int]$IntervalSec = 10,
    [double]$MinFreeGBToStart = 4.0,
    [double]$WarnFreeGB = 2.5,
    [double]$KillFreeGB = 1.2,
    [double]$KillBlenderGB = 7.0,
    [string]$LogPath = ""
)

$ErrorActionPreference = "SilentlyContinue"
$repoRoot = Split-Path -Parent $PSScriptRoot
if ([string]::IsNullOrWhiteSpace($LogPath)) {
    $LogPath = Join-Path $repoRoot "docs\deepseek\team\resource-log.csv"
}
$logDir = Split-Path -Parent $LogPath
if (-not (Test-Path -LiteralPath $logDir)) { New-Item -ItemType Directory -Path $logDir -Force | Out-Null }

function Get-FreeGB {
    $os = Get-CimInstance Win32_OperatingSystem
    return [math]::Round($os.FreePhysicalMemory / 1MB, 2)
}
function Get-CpuPct {
    try {
        $c = Get-CimInstance Win32_Processor | Measure-Object -Property LoadPercentage -Average
        if ($c.Average -ne $null) { return [math]::Round([double]$c.Average, 1) }
    } catch {}
    return -1
}
function Get-BlenderInfo {
    $procs = @(Get-Process -Name blender -ErrorAction SilentlyContinue)
    $wsMB = 0
    foreach ($p in $procs) { $wsMB += [double]$p.WorkingSet64 / 1MB }
    return @{ Count = $procs.Count; WSMB = [math]::Round($wsMB, 0) }
}
function Get-GpuInfo {
    $smi = Get-Command nvidia-smi -ErrorAction SilentlyContinue
    if (-not $smi) { return "NA,NA,NA" }
    try {
        $line = & $smi.Source --query-gpu=memory.used,utilization.gpu,temperature.gpu --format=csv,noheader,nounits 2>$null | Select-Object -First 1
        if ($line) { return (($line -replace '\s', '') -replace ',', ',') }
    } catch {}
    return "NA,NA,NA"
}
function Write-Row([string]$action) {
    $b = Get-BlenderInfo
    $gpu = Get-GpuInfo
    $line = "{0},{1},{2},{3},{4},{5},{6}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), (Get-FreeGB), (Get-CpuPct), $b.Count, $b.WSMB, $gpu, $action
    Add-Content -LiteralPath $LogPath -Value $line -Encoding UTF8
    return $line
}

if ($Preflight) {
    $free = Get-FreeGB
    $b = Get-BlenderInfo
    $ok = $true
    if ($free -lt $MinFreeGBToStart) { $ok = $false }
    if ($b.Count -gt 0) { $ok = $false }
    $row = Write-Row ("preflight:" + $(if ($ok) { "PASS" } else { "FAIL" }))
    Write-Output $row
    if ($ok) { exit 0 } else { exit 1 }
}

if ($Watch) {
    if (-not (Test-Path -LiteralPath $LogPath)) {
        Add-Content -LiteralPath $LogPath -Value "timestamp,freeGB,cpuPct,blenderCount,blenderWSMB,gpuUsedMiB,gpuUtilPct,gpuTempC,action" -Encoding UTF8
    }
    while ($true) {
        $free = Get-FreeGB
        $b = Get-BlenderInfo
        $action = "ok"
        if ($free -lt $WarnFreeGB) { $action = "WARN-low-memory" }
        if ($KillOnBreach -and $b.Count -gt 0 -and ($free -lt $KillFreeGB -or $b.WSMB -gt ($KillBlenderGB * 1024))) {
            foreach ($p in @(Get-Process -Name blender -ErrorAction SilentlyContinue)) {
                Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue
            }
            $action = "STOPPED-blender-guard"
        }
        Write-Row $action | Out-Null
        Start-Sleep -Seconds $IntervalSec
    }
}

Write-Output "Usage: -Preflight [-MinFreeGBToStart 4] | -Watch [-KillOnBreach] [-IntervalSec 10] [-WarnFreeGB 2.5] [-KillFreeGB 1.2] [-KillBlenderGB 7.0]"
Write-Output ("LogPath=" + $LogPath)