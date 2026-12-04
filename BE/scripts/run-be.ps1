param([int]$Port = 38080, [string]$Database = '', [string]$Name = 'be', [int]$FrontendPort = 0, [switch]$Simulator)
$ErrorActionPreference = 'Stop'
$be = Split-Path $PSScriptRoot -Parent
. (Join-Path $be '.local\env.ps1')
$vnpayEnv = Join-Path $be '.local\vnpay.env.ps1'
if ($Simulator) { foreach ($v in 'VNPAY_TMN_CODE', 'VNPAY_HASH_SECRET', 'VNPAY_RETURN_URL') { Remove-Item "Env:$v" -ErrorAction SilentlyContinue }; $env:NEXUS_PAYMENT_PROVIDER = 'simulator' }
elseif (Test-Path $vnpayEnv) { . $vnpayEnv }
if ($FrontendPort -gt 0) { $env:VNPAY_RETURN_URL = "http://127.0.0.1:$FrontendPort/#/payment-return" }
$env:SERVER_PORT = "$Port"
if ($Database) { $env:DB_URL = ($env:DB_URL -replace '/[^/]+$', ('/' + $Database)) }
$java = if ($env:JAVA_HOME -and (Test-Path (Join-Path $env:JAVA_HOME 'bin\java.exe'))) { Join-Path $env:JAVA_HOME 'bin\java.exe' } else { (Get-Command java -ErrorAction SilentlyContinue).Source }
if (-not $java) { throw 'Java 21+ not found: set JAVA_HOME or add java to PATH.' }
$jar = Get-ChildItem (Join-Path $be 'target') -Filter 'platform-*.jar' | Where-Object { $_.Name -notlike '*original*' } | Sort-Object LastWriteTime -Descending | Select-Object -First 1
if (-not $jar) { throw 'No jar in target\ - run: mvn -DskipTests package' }
$run = Join-Path $be '.local\run'; New-Item -ItemType Directory -Force $run | Out-Null
$copy = Join-Path $run "$Name.jar"; Copy-Item $jar.FullName $copy -Force
$p = Start-Process -FilePath $java -ArgumentList @('-jar', $copy) -WorkingDirectory $be -RedirectStandardOutput (Join-Path $run "$Name.log") -RedirectStandardError (Join-Path $run "$Name.err.log") -PassThru -WindowStyle Hidden
$p.Id | Set-Content (Join-Path $run "$Name.pid")
$mode = if ($env:NEXUS_PAYMENT_PROVIDER -eq 'simulator') { 'simulator (tests only)' } elseif ($env:VNPAY_TMN_CODE -and $env:VNPAY_HASH_SECRET) { 'VNPAY sandbox (credentials present, not shown)' } else { 'VNPAY sandbox WITHOUT credentials: the backend will refuse to start (create .localnpay.env.ps1)' }
"Backend starting: PID $($p.Id) port $Port payment mode: $mode; db $((($env:DB_URL) -split '/')[-1]) (log $run\$Name.log)"
