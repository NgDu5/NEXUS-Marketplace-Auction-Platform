param([string]$Name = 'fe')
$fe = Split-Path $PSScriptRoot -Parent
$pidFile = Join-Path $fe ".local\$Name.pid"
if (-not (Test-Path $pidFile)) { 'No pid file - nothing to stop.'; return }
$id = [int](Get-Content $pidFile)
$proc = Get-CimInstance Win32_Process -Filter "ProcessId=$id" -ErrorAction SilentlyContinue
if (-not $proc) { 'Process not running.'; Remove-Item $pidFile; return }
if ($proc.CommandLine -notlike "*$fe*") { "PID $id is not this project's frontend - not touching it."; return }
Stop-Process -Id $id
Remove-Item $pidFile
"Stopped frontend PID $id."
