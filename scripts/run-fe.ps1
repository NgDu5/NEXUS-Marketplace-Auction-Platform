param([int]$Port = 35173, [string]$Api = 'http://127.0.0.1:38080', [string]$Name = 'fe')
$ErrorActionPreference = 'Stop'
$fe = Split-Path $PSScriptRoot -Parent
if (-not (Test-Path (Join-Path $fe 'dist\index.html'))) { throw 'No dist\ - run: npm run build' }
$run = Join-Path $fe '.local'; New-Item -ItemType Directory -Force $run | Out-Null
$env:NEXUS_PREVIEW_PORT = "$Port"; $env:VITE_API_TARGET = $Api
$node = (Get-Command node).Source
$vite = Join-Path $fe 'node_modules\vite\bin\vite.js'
$p = Start-Process -FilePath $node -ArgumentList @($vite, 'preview', '--host', '127.0.0.1') -WorkingDirectory $fe -RedirectStandardOutput (Join-Path $run "$Name.log") -RedirectStandardError (Join-Path $run "$Name.err.log") -PassThru -WindowStyle Hidden
$p.Id | Set-Content (Join-Path $run "$Name.pid")
"Frontend starting: PID $($p.Id) http://127.0.0.1:$Port (api -> $Api)"
