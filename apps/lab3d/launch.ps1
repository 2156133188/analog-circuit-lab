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
    $edgeCandidates = @(
        (Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'),
        (Join-Path $env:ProgramFiles 'Microsoft\Edge\Application\msedge.exe'),
        (Join-Path $env:LOCALAPPDATA 'Microsoft\Edge\Application\msedge.exe')
    ) | Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Leaf) }

    if ($edgeCandidates) {
        Start-Process -FilePath $edgeCandidates[0] -ArgumentList @(
            '--no-first-run', '--use-angle=d3d11', '--no-proxy-server', "--app=$url"
        )
    } else {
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
