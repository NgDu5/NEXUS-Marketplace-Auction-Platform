$be = Split-Path $PSScriptRoot -Parent
$ipn = (Get-Content (Join-Path $be '.local\ipn-url.txt') -Raw).Trim()
$h = ([uri]$ipn).GetLeftPart([System.UriPartial]::Authority)
function S($u, $m = 'GET') { try { $r = Invoke-WebRequest $u -Method $m -UseBasicParsing -TimeoutSec 20; "$([int]$r.StatusCode) $(($r.Content -replace '\s+', ' ').Substring(0, [Math]::Min(80, $r.Content.Length)))" } catch { if ($_.Exception.Response) { "$([int]$_.Exception.Response.StatusCode)" } else { "0 (no answer: $($_.Exception.Message))" } } }
$ok = $true
$r = S $ipn; "GET  /api/v1/integrations/payment/VNPAY/ipn (unsigned)        -> $r   (expected 200 with RspCode 97 from the backend)"; if ($r -notmatch '"RspCode":"97"') { $ok = $false }
foreach ($t in @(@('POST', '/api/v1/integrations/payment/VNPAY/ipn'), @('GET', '/api/v1/integrations/payment/VNPAY/return'), @('GET', '/api/v1/wallet'), @('GET', '/actuator/health'), @('GET', '/swagger-ui.html'), @('GET', '/v3/api-docs'), @('GET', '/'), @('GET', '/api/v1/integrations/payment/VNPAY/ipn/../../../wallet'))) {
    $r = S ($h + $t[1]) $t[0]; "{0,-5}{1,-62} -> {2}   (expected 404)" -f $t[0], $t[1], $r; if ($r -ne '404') { $ok = $false }
}
$r = S ($ipn + '?x=' + ('a' * 5000)); "GET  IPN with a 5000-char query                                  -> $r   (expected 414: refused by the proxy)"; if ($r -ne '414') { $ok = $false }
if ($ok) { 'RESULT: only the IPN GET is exposed' } else { 'RESULT: UNEXPECTED EXPOSURE'; exit 1 }
