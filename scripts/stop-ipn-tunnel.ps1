param([switch]$Keeper)
$be = Split-Path $PSScriptRoot -Parent
$names = @('ipn-proxy', 'ipn-tunnel'); if ($Keeper) { $names = @('ipn-keeper') + $names }
foreach ($n in $names) {
    $f = Join-Path $be ".local\run\$n.pid"
    if (-not (Test-Path $f)) { continue }
    $id = [int](Get-Content $f)
    $p = Get-CimInstance Win32_Process -Filter "ProcessId=$id" -ErrorAction SilentlyContinue
    if ($p -and ($p.CommandLine -like '*ipn-proxy.mjs*' -or $p.CommandLine -like '*localhost.run*' -or $p.CommandLine -like '*serveo*' -or $p.CommandLine -like '*keep-ipn-tunnel*')) { Stop-Process -Id $id; "Stopped $n PID $id." } else { "$n PID $id is not running or is not ours; not touching it." }
    Remove-Item $f
}
