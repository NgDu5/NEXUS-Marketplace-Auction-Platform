<#
.SYNOPSIS
  Runs the Nexus local Docker stack with YOUR OWN PostgreSQL 18 (data volume stays on your machine).

.DESCRIPTION
  .\scripts\docker.ps1 db        start only PostgreSQL (for running the backend from Maven/IDE against 127.0.0.1:$DB_PORT)
  .\scripts\docker.ps1 up        start PostgreSQL + backend + frontend (builds images; FE repo must sit next to this one, or set FRONTEND_CONTEXT)
  .\scripts\docker.ps1 test      run `mvn verify` in a container against the separate nexus_private_test database
  .\scripts\docker.ps1 status    show containers and health
  .\scripts\docker.ps1 logs      follow logs
  .\scripts\docker.ps1 down      stop and remove containers; the data volume is KEPT
  .\scripts\docker.ps1 destroy-data   delete this stack's data volume (asks for confirmation); only for a deliberately fresh database

  Add -Member thai|phuoc|du|duy|phuong|binh for a private member profile and .env.docker.<member>.
  The test command creates a fresh nexus_private_test_* database and keeps it after the run.

  First run creates .env.docker (git-ignored) with random local passwords and a demo signing key. Nothing secret is printed or committed.
  Optional overrides in .env.docker: DB_PORT (55432), BACKEND_PORT (18080), FRONTEND_PORT (15173), COMPOSE_PROJECT_NAME (nexus-mvp-dev), NEXUS_PAYMENT_PROVIDER, and for the VNPAY sandbox VNPAY_TMN_CODE / VNPAY_HASH_SECRET / VNPAY_RETURN_URL.
#>
[CmdletBinding()]
param(
    [Parameter(Position = 0)][ValidateSet('db', 'up', 'test', 'status', 'logs', 'down', 'destroy-data')][string]$Command = 'status',
    [ValidateSet('thai', 'phuoc', 'du', 'duy', 'phuong', 'binh')][string]$Member
)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)

$docker = (Get-Command docker -ErrorAction SilentlyContinue).Source
if (-not $docker -and (Test-Path 'C:\Program Files\Docker\Docker\resources\bin\docker.exe')) { $docker = 'C:\Program Files\Docker\Docker\resources\bin\docker.exe' }
if (-not $docker) { throw 'Docker not found. Install Docker Desktop and start it.' }

function New-Secret([int]$length) {
    $chars = [char[]]'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    $bytes = New-Object byte[] $length
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    -join ($bytes | ForEach-Object { $chars[$_ % $chars.Length] })
}

$envFile = if ($Member) { ".env.docker.$Member" } else { '.env.docker' }
if (-not (Test-Path -LiteralPath $envFile)) {
    $settings = @()
    if ($Member) {
        $template = Join-Path $PSScriptRoot "../docker/members/$Member/.env.example"
        $settings = @(Get-Content -LiteralPath $template)
    }
    $localSettings = @('# Local secrets of YOUR machine. Git-ignored; never share or commit.') + $settings + @(
        "POSTGRES_ADMIN_PASSWORD=$(New-Secret 24)",
        "NEXUS_MIGRATION_PASSWORD=$(New-Secret 24)",
        "NEXUS_APP_PASSWORD=$(New-Secret 24)",
        "NEXUS_DEMO_SIGNING_KEY=$(New-Secret 48)"
    )
    $localSettings | Set-Content -LiteralPath $envFile -Encoding ascii
    Write-Host "Created $envFile with random local secrets."
}
$compose = @('compose', '--env-file', $envFile)

function Assert-SandboxCredentials {
    $values = @{}
    foreach ($line in Get-Content -LiteralPath $envFile) { if ($line -match '^\s*([A-Z_]+)=(.*)$') { $values[$Matches[1]] = $Matches[2].Trim() } }
    $provider = if ($values['NEXUS_PAYMENT_PROVIDER']) { $values['NEXUS_PAYMENT_PROVIDER'] } else { 'vnpay' }
    if ($provider -ne 'vnpay') { return }
    if (-not $values['VNPAY_TMN_CODE'] -or -not $values['VNPAY_HASH_SECRET']) {
        throw "The VNPAY sandbox needs your own merchant credentials: set VNPAY_TMN_CODE and VNPAY_HASH_SECRET in $envFile (git-ignored; values are never printed). The application does not start without them and does not fall back to the simulator."
    }
}

function Invoke-Docker {
    & $docker @compose @args
    if ($LASTEXITCODE -ne 0) { throw "docker compose $($args -join ' ') failed with exit code $LASTEXITCODE" }
}

switch ($Command) {
    'db'      { Invoke-Docker up -d --wait db }
    'up'      {
        Assert-SandboxCredentials
        Invoke-Docker --profile app up -d --build --wait
    }
    'test'    {
        Invoke-Docker up -d --wait db
        $testDatabase = 'nexus_private_test_' + (Get-Date -Format 'yyyyMMddHHmmss') + '_' + [Guid]::NewGuid().ToString('N').Substring(0, 6)
        Invoke-Docker exec -T db createdb -U postgres -O nexus_migrator $testDatabase
        Invoke-Docker exec -T db psql -U postgres -d postgres -v ON_ERROR_STOP=1 -c "REVOKE ALL ON DATABASE $testDatabase FROM PUBLIC; GRANT CONNECT ON DATABASE $testDatabase TO nexus_app;"
        Write-Host "Test database: $testDatabase (preserved after the run)."
        $testUrl = "jdbc:postgresql://db:5432/$testDatabase"
        Invoke-Docker --profile test run --rm -e "TEST_DB_URL=$testUrl" -e "DB_URL=$testUrl" be-test
    }
    'status'  { Invoke-Docker --profile app ps }
    'logs'    { Invoke-Docker --profile app logs -f --tail 100 }
    'down'    { Invoke-Docker --profile app --profile test down }
    'destroy-data' {
        $answer = Read-Host 'This deletes the local Nexus database volume of this stack. Type DELETE to continue'
        if ($answer -ne 'DELETE') { Write-Host 'Cancelled.'; return }
        Invoke-Docker --profile app --profile test down --volumes
    }
}
