$ErrorActionPreference = 'Stop'
$root = [System.IO.Path]::GetFullPath($PSScriptRoot)
$rootPrefix = $root.TrimEnd('\') + '\'
$listener = $null
$port = 8765

while ($port -lt 8865) {
    $listener = [System.Net.HttpListener]::new()
    $listener.Prefixes.Add("http://127.0.0.1:$port/")
    try {
        $listener.Start()
        break
    } catch {
        $listener.Close()
        $port++
    }
}

if (-not $listener.IsListening) {
    throw '无法找到可用端口（8765–8864）。'
}

$url = "http://127.0.0.1:$port/"
Write-Host "实验台已启动： $url"
Write-Host '保持此窗口打开；关闭窗口即可停止服务。'

if ($env:MODIAN_SERVE_ONLY -ne '1') {
    $browserSpecs = @(
        @{ Rel = 'Microsoft\Edge\Application\msedge.exe'; Profile = 'EdgeProfile' },
        @{ Rel = 'Google\Chrome\Application\chrome.exe'; Profile = 'ChromeProfile' }
    )
    $launched = $false
    foreach ($spec in $browserSpecs) {
        $found = @(
            (Join-Path ${env:ProgramFiles(x86)} $spec.Rel),
            (Join-Path $env:ProgramFiles $spec.Rel),
            (Join-Path $env:LOCALAPPDATA $spec.Rel)
        ) | Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Leaf) } | Select-Object -First 1

        if ($found) {
            $profileDir = Join-Path $env:LOCALAPPDATA ("ModianWorkbench\" + $spec.Profile)
            $prefsPath = Join-Path $profileDir 'Default\Preferences'
            if (Test-Path -LiteralPath $prefsPath -PathType Leaf) {
                try {
                    $json = Get-Content -LiteralPath $prefsPath -Raw -Encoding UTF8 | ConvertFrom-Json
                    if ($json.browser) {
                        $changed = $false
                        foreach ($prop in $json.browser.PSObject.Properties) {
                            if ($prop.Name -eq 'window_placement' -or $prop.Name -like 'window_placement_*' -or $prop.Name -eq 'app_window_placement') {
                                $wp = $prop.Value
                                if ($wp -and $wp.PSObject.Properties['maximized'] -and $wp.maximized -ne $true) {
                                    $wp.maximized = $true
                                    $changed = $true
                                }
                            }
                        }
                        if ($changed) {
                            $json | ConvertTo-Json -Depth 100 -Compress | Set-Content -LiteralPath $prefsPath -Encoding UTF8
                        }
                    }
                } catch {}
            }
            Start-Process -FilePath $found -WindowStyle Maximized -ArgumentList @(
                "--user-data-dir=$profileDir", '--no-first-run', '--use-angle=d3d11', '--no-proxy-server', '--start-maximized', "--app=$url"
            )
            $launched = $true
            break
        }
    }
    if (-not $launched) {
        Start-Process $url
    }
}

$contentTypes = @{
    '.css' = 'text/css; charset=utf-8'
    '.glb' = 'model/gltf-binary'
    '.gltf' = 'model/gltf+json; charset=utf-8'
    '.html' = 'text/html; charset=utf-8'
    '.jpg' = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.js' = 'text/javascript; charset=utf-8'
    '.mjs' = 'text/javascript; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.pdf' = 'application/pdf'
    '.png' = 'image/png'
    '.svg' = 'image/svg+xml'
    '.txt' = 'text/plain; charset=utf-8'
    '.wasm' = 'application/wasm'
    '.webp' = 'image/webp'
}

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        try {
            if ($context.Request.HttpMethod -notin @('GET', 'HEAD')) {
                $context.Response.StatusCode = 405
                continue
            }

            $relativePath = [System.Uri]::UnescapeDataString($context.Request.Url.AbsolutePath.TrimStart('/'))
            if (-not $relativePath) { $relativePath = 'index.html' }
            $filePath = [System.IO.Path]::GetFullPath((Join-Path $root $relativePath))

            if (-not $filePath.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase)) {
                $context.Response.StatusCode = 404
                continue
            }

            if (-not (Test-Path -LiteralPath $filePath -PathType Leaf)) {
                $context.Response.StatusCode = 404
                continue
            }

            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $extension = [System.IO.Path]::GetExtension($filePath).ToLowerInvariant()
            if ($contentTypes.ContainsKey($extension)) {
                $context.Response.ContentType = $contentTypes[$extension]
            } else {
                $context.Response.ContentType = 'application/octet-stream'
            }
            $context.Response.Headers['Cache-Control'] = 'no-cache'
            $context.Response.ContentLength64 = $bytes.Length
            if ($context.Request.HttpMethod -eq 'GET') {
                $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
            }
        } catch {
            $context.Response.StatusCode = 500
        } finally {
            $context.Response.Close()
        }
    }
} finally {
    $listener.Stop()
    $listener.Close()
}
