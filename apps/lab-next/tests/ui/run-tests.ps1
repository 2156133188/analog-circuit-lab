# 独立测试运行器（Lane 4 / ui）
# 不依赖 apps/lab-next/package.json 的 test 脚本；直接 esbuild 打包 tests/ui 下的 .test.ts 到 _build，
# 再用 node --test 跑显式 .mjs 路径（node --test 不接受目录传参）。
# 用法：在仓库根或任意目录执行  pwsh apps/lab-next/tests/ui/run-tests.ps1
$ErrorActionPreference = 'Stop'

$scriptDir = $PSScriptRoot
$repoRoot = Resolve-Path (Join-Path $scriptDir '..\..\..\..')
$esbuild = Join-Path $repoRoot 'node_modules\.bin\esbuild.cmd'

$tests = @('course-spec.test', 'scoring.test', 'draft-roundtrip.test')
$srcArgs = $tests | ForEach-Object { Join-Path $scriptDir "$_.ts" }
$buildDir = Join-Path $scriptDir '_build'

& $esbuild @srcArgs `
  --bundle --platform=node --format=esm `
  --outdir=$buildDir --loader:.css=empty `
  --out-extension:.js=.mjs --log-level=warning
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$mjsArgs = $tests | ForEach-Object { Join-Path $buildDir "$_.mjs" }
& node --test @mjsArgs
exit $LASTEXITCODE
