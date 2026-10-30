param([int]$BackendPort = 38080, [int]$CheckSeconds = 30, [int]$MaxOutageMinutes = 45, [string]$Provider = 'serveo', [string]$Subdomain = 'nexus-ipn-thai05')
$be = Split-Path $PSScriptRoot -Parent
$run = Join-Path $be '.local\run'; New-Item -ItemType Directory -Force $run | Out-Null
$log = Join-Path $run 'ipn-keeper.log'
$PID | Set-Content (Join-Path $run 'ipn-keeper.pid')
function Say($m) { "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $m" | Add-Content $log }
function Get-Status($u) { try { [int](Invoke-WebRequest $u -UseBasicParsing -TimeoutSec 15 -MaximumRedirection 0).StatusCode } catch { if ($_.Exception.Response) { [int]$_.Exception.Response.StatusCode } else { 0 } } }
function Ipn-Answers($u) { try { (Invoke-WebRequest $u -UseBasicParsing -TimeoutSec 15).Content -match '"RspCode":"97"' } catch { $false } }
function Verify-Exposure($ipn) {
    $host_ = ([uri]$ipn).GetLeftPart([System.UriPartial]::Authority)
    $bad = @(); foreach ($p in '/actuator/health', '/api/v1/wallet', '/swagger-ui.html', '/') { $s = Get-Status ($host_ + $p); if ($s -ne 404) { $bad += "$p=$s" } }
    if ($bad.Count) { "NOT ISOLATED: " + ($bad -join ', ') } else { 'ISOLATED: unsigned IPN -> 97, 4 other paths -> 404' }
}
$urlFile = Join-Path $be '.local\ipn-url.txt'
Say "keeper started (backend $BackendPort, $Provider, max outage $MaxOutageMinutes min)"
$downSince = $null; $attempt = 0; $misses = 0
$localIpn = 'http://127.0.0.1:38990/api/v1/integrations/payment/VNPAY/ipn'
function Ssh-Alive { $f = Join-Path $run 'ipn-tunnel.pid'; if (-not (Test-Path $f)) { return $false }; $p = Get-CimInstance Win32_Process -Filter "ProcessId=$([int](Get-Content $f))" -ErrorAction SilentlyContinue; [bool]($p -and $p.CommandLine -like '*serveo_ed25519*') }
while ($true) {
    $ipn = if (Test-Path $urlFile) { (Get-Content $urlFile -Raw).Trim() } else { '' }
    if ($ipn -and (Ipn-Answers $ipn)) {
        if ($downSince) { Say ("recovered after $([int]((Get-Date) - $downSince).TotalSeconds) s, $attempt attempt(s); " + (Verify-Exposure $ipn)); $downSince = $null; $attempt = 0 }
        $misses = 0; Start-Sleep $CheckSeconds; continue
    }
    if (-not $downSince -and (Ssh-Alive)) {
        $misses++
        if (-not (Ipn-Answers $localIpn)) { if ($misses -in 1, 10) { Say 'public IPN url not answering and the local IPN proxy/backend is not answering either: waiting for the backend, tunnel left alone' }; Start-Sleep 10; continue }
        if ($misses -lt 4) { Start-Sleep 10; continue }
    }
    if (-not $downSince) { $downSince = Get-Date; Say 'public IPN url not answering - recovery starts' }
    if (((Get-Date) - $downSince).TotalMinutes -gt $MaxOutageMinutes) { Say "GAVE UP after $MaxOutageMinutes min without a tunnel; run run-ipn-tunnel.ps1 by hand (see README). Pending payments are settled later by the reconciliation job."; break }
    $attempt++
    $outFile = Join-Path $run 'ipn-keeper.child.out'
    $child = Start-Process powershell -ArgumentList '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $PSScriptRoot 'run-ipn-tunnel.ps1'), '-BackendPort', $BackendPort, '-Provider', $Provider, '-Subdomain', $Subdomain -PassThru -WindowStyle Hidden -RedirectStandardOutput $outFile -RedirectStandardError "$outFile.err"
    $child.WaitForExit()
    $txt = ((Get-Content $outFile -ErrorAction SilentlyContinue) -join ' ') + ' ' + ((Get-Content "$outFile.err" -ErrorAction SilentlyContinue) -join ' ')
    Say ("attempt ${attempt}: " + $(if ($txt -match 'Public IPN URL') { 'tunnel started' } else { ($txt -replace '\s+', ' ').Substring(0, [Math]::Min(160, ($txt -replace '\s+', ' ').Length)) }))
    if ($txt -notmatch 'Public IPN URL') { Start-Sleep ([Math]::Min(120, 20 * [Math]::Pow(2, [Math]::Min($attempt - 1, 3)))) }
}
