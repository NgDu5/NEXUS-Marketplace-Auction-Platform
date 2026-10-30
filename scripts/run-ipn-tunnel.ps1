param([int]$ProxyPort = 38990, [int]$BackendPort = 38080, [string]$Provider = 'serveo', [string]$Subdomain = 'nexus-ipn-thai05')
$ErrorActionPreference = 'Stop'
$be = Split-Path $PSScriptRoot -Parent
$run = Join-Path $be '.local\run'; New-Item -ItemType Directory -Force $run | Out-Null
$node = (Get-Command node).Source
& (Join-Path $PSScriptRoot 'stop-ipn-tunnel.ps1') | Out-Null
Get-CimInstance Win32_Process -Filter "Name='ssh.exe'" | Where-Object { $_.CommandLine -like "*$be*serveo_ed25519*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -ErrorAction SilentlyContinue }
Start-Sleep 3
$proxy = Start-Process -FilePath $node -ArgumentList @((Join-Path $PSScriptRoot 'ipn-proxy.mjs'), "$ProxyPort", "http://127.0.0.1:$BackendPort") -RedirectStandardOutput (Join-Path $run 'ipn-proxy.log') -RedirectStandardError (Join-Path $run 'ipn-proxy.err.log') -PassThru -WindowStyle Hidden
$proxy.Id | Set-Content (Join-Path $run 'ipn-proxy.pid')
$tlog = Join-Path $run 'ipn-tunnel.log'
$common = @('-o', 'StrictHostKeyChecking=accept-new', '-o', 'ServerAliveInterval=30', '-o', 'ExitOnForwardFailure=yes')
if ($Provider -eq 'serveo') {
    $key = Join-Path $be '.local\serveo_ed25519'
    if (-not (Test-Path $key)) { throw "Missing $key. Create it with: ssh-keygen -t ed25519 -N '' -f $key   and register the .pub at https://console.serveo.net" }
    $sshArgs = $common + @('-i', $key, '-o', 'IdentitiesOnly=yes', '-R', "${Subdomain}:80:127.0.0.1:${ProxyPort}", 'serveo.net'); $pattern = 'https://[A-Za-z0-9.-]+\.serveousercontent\.com'
} else {
    $sshArgs = $common + @('-R', "80:127.0.0.1:${ProxyPort}", 'nokey@localhost.run'); $pattern = 'https://[a-z0-9]+\.lhr\.life'
}
$ssh = Start-Process -FilePath (Get-Command ssh).Source -ArgumentList $sshArgs -RedirectStandardOutput $tlog -RedirectStandardError (Join-Path $run 'ipn-tunnel.err.log') -PassThru -WindowStyle Hidden
$ssh.Id | Set-Content (Join-Path $run 'ipn-tunnel.pid')
$url = $null
for ($i = 0; $i -lt 60 -and -not $url; $i++) {
    Start-Sleep 1
    $text = (Get-Content $tlog -Raw -ErrorAction SilentlyContinue) -replace "`e\[[0-9;]*m", ''
    $m = [regex]::Match([string]$text, $pattern)
    if ($m.Success) { $url = $m.Value }
    if ($ssh.HasExited) { throw "The tunnel exited: $((@(Get-Content $tlog -ErrorAction SilentlyContinue) -join ' ') -replace "`e\[[0-9;]*m", '') $((@(Get-Content (Join-Path $run 'ipn-tunnel.err.log') -ErrorAction SilentlyContinue)) -join ' ')" }
}
if (-not $url) { throw 'No public URL was assigned within 60 s; see BE\.local\run\ipn-tunnel.log' }
$ipn = "$url/api/v1/integrations/payment/VNPAY/ipn"
$ipn | Set-Content (Join-Path $be '.local\ipn-url.txt')
"Public IPN URL: $ipn"
$reach = try { (Invoke-WebRequest $ipn -UseBasicParsing -TimeoutSec 20).Content } catch { $_.Exception.Message }
"Reachability (an unsigned request must be answered RspCode 97 by the backend): $reach"
