param([string]$Name = 'be')
$be = Split-Path $PSScriptRoot -Parent
$pidFile = Join-Path $be ".local\run\$Name.pid"
if (-not (Test-Path $pidFile)) { 'No pid file - nothing to stop.'; return }
$id = [int](Get-Content $pidFile)
$proc = Get-CimInstance Win32_Process -Filter "ProcessId=$id" -ErrorAction SilentlyContinue
if (-not $proc) { 'Process not running.'; Remove-Item $pidFile; return }
if ($proc.CommandLine -notlike "*$be*") { "PID $id is not this project's backend - not touching it."; return }
Stop-Process -Id $id
Remove-Item $pidFile
"Stopped backend PID $id."
