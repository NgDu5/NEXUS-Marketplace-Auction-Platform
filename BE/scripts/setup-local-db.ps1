<#
.SYNOPSIS
  Creates (or reuses) a PRIVATE PostgreSQL cluster for Nexus local development and tests, then writes .local/env.ps1.

.DESCRIPTION
  * Never touches an existing PostgreSQL service: the cluster lives in <repo>/.local/postgres-data and listens on 127.0.0.1:<Port>.
  * Idempotent: running it again re-uses the cluster, roles and databases and only starts the server when it is stopped.
  * Verifies that the server answering on <Port> really is this cluster (data_directory check) before doing anything else.
  * Secrets are generated on first run into .local/secrets.json (git-ignored). Nothing secret is printed.
  * Creates two databases: nexus_private_demo (run the app) and nexus_private_test (integration tests only).

  Usage:   pwsh/powershell  ./scripts/setup-local-db.ps1  [-PgBin 'C:\Program Files\PostgreSQL\17\bin'] [-Port 55432]
  Then:    . ./.local/env.ps1      # loads DB_URL, TEST_DB_URL, passwords, signing key into the current shell
#>
[CmdletBinding()]
param(
    [string]$PgBin = $(if ($env:NEXUS_PG_BIN) { $env:NEXUS_PG_BIN } else { $env:PG_BIN }),
    [int]$Port = 0,
    [string]$LocalDir
)
$ErrorActionPreference = 'Stop'
if (-not $LocalDir) {
    $scriptDir = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Path }
    $LocalDir = Join-Path (Split-Path -Parent $scriptDir) '.local'
}

function Find-PgBin {
    if ($PgBin -and (Test-Path (Join-Path $PgBin 'initdb.exe'))) { return (Resolve-Path $PgBin).Path }
    $roots = @("$env:ProgramFiles\PostgreSQL", "${env:ProgramFiles(x86)}\PostgreSQL")
    foreach ($root in $roots) {
        if (Test-Path $root) {
            $hit = Get-ChildItem $root -Directory | Sort-Object { [int]($_.Name -replace '\D', '0') } -Descending |
                ForEach-Object { Join-Path $_.FullName 'bin' } | Where-Object { Test-Path (Join-Path $_ 'initdb.exe') } | Select-Object -First 1
            if ($hit) { return $hit }
        }
    }
    $cmd = Get-Command initdb.exe -ErrorAction SilentlyContinue
    if ($cmd) { return Split-Path -Parent $cmd.Source }
    throw 'PostgreSQL binaries (initdb/pg_ctl/psql) not found. Install PostgreSQL 16+ or pass -PgBin <path to bin>.'
}

function New-Secret([int]$length) {
    $chars = [char[]]'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    $bytes = New-Object byte[] $length
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    -join ($bytes | ForEach-Object { $chars[$_ % $chars.Length] })
}

$bin = Find-PgBin
$initdb = Join-Path $bin 'initdb.exe'; $pgctl = Join-Path $bin 'pg_ctl.exe'; $psql = Join-Path $bin 'psql.exe'
New-Item -ItemType Directory -Force $LocalDir | Out-Null
$LocalDir = (Resolve-Path $LocalDir).Path
$dataDir = Join-Path $LocalDir 'postgres-data'

function Test-PortFree([int]$candidate) {
    try { $l = [System.Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, $candidate); $l.Start(); $l.Stop(); $true } catch { $false }
}
$portFile = Join-Path $LocalDir 'port.txt'
if ($Port -eq 0) {
    if (Test-Path $portFile) { $Port = [int](Get-Content $portFile) }
    else {
        $Port = [int](55432..55480 | Where-Object { Test-PortFree $_ } | Select-Object -First 1)
        if (-not $Port) { throw 'No free local TCP port found in 55432-55480; pass -Port.' }
    }
}
Set-Content -Path $portFile -Value $Port -Encoding ascii
$secretsFile = Join-Path $LocalDir 'secrets.json'

if (Test-Path $secretsFile) { $secrets = Get-Content $secretsFile -Raw | ConvertFrom-Json }
else {
    $secrets = [pscustomobject]@{ admin = (New-Secret 24); app = (New-Secret 24); migrator = (New-Secret 24); signingKey = (New-Secret 48) }
    $secrets | ConvertTo-Json | Set-Content -Path $secretsFile -Encoding ascii
}

if (-not (Test-Path (Join-Path $dataDir 'PG_VERSION'))) {
    Write-Host "Creating private cluster in $dataDir"
    $pwfile = Join-Path $LocalDir 'pwfile.tmp'
    Set-Content -Path $pwfile -Value $secrets.admin -Encoding ascii
    try { & $initdb -D $dataDir -U nexus_admin -A scram-sha-256 -E UTF8 --locale=C --pwfile=$pwfile 2>&1 | Out-Null; if ($LASTEXITCODE) { throw 'initdb failed' } }
    finally { Remove-Item $pwfile -Force -ErrorAction SilentlyContinue }
}

& $pgctl status -D $dataDir *> $null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Starting private cluster on 127.0.0.1:$Port"
    $log = Join-Path $LocalDir 'postgres.log'
    cmd /c "`"$pgctl`" start -D `"$dataDir`" -o `"-p $Port -c listen_addresses=127.0.0.1`" -l `"$log`" >NUL 2>&1"
    $ready = Join-Path $bin 'pg_isready.exe'
    $up = $false
    foreach ($i in 1..40) { & $ready -h 127.0.0.1 -p $Port *> $null; if ($LASTEXITCODE -eq 0) { $up = $true; break }; Start-Sleep -Milliseconds 500 }
    if (-not $up) { throw "PostgreSQL did not become ready; see $log (is port $Port already used by another server?)" }
}

$env:PGPASSWORD = $secrets.admin; $env:PGCLIENTENCODING = 'UTF8'
function Invoke-Psql([string]$database, [string]$sql) {
    $out = $sql | & $psql -X -A -t -v ON_ERROR_STOP=1 -h 127.0.0.1 -p $Port -U nexus_admin -d $database
    if ($LASTEXITCODE) { throw "psql failed on $database" }
    $out
}

$served = (Invoke-Psql 'postgres' 'show data_directory;' | Select-Object -First 1).Trim()
if ((Resolve-Path $served).Path -ne $dataDir) { throw "Port $Port is served by a different cluster ($served). Refusing to continue; pass -Port with a free port." }

Invoke-Psql 'postgres' @"
DO `$`$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='nexus_migrator') THEN CREATE ROLE nexus_migrator LOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='nexus_app') THEN CREATE ROLE nexus_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS; END IF;
END `$`$;
ALTER ROLE nexus_migrator PASSWORD '$($secrets.migrator)';
ALTER ROLE nexus_app PASSWORD '$($secrets.app)';
"@ | Out-Null

foreach ($db in 'nexus_private_demo', 'nexus_private_test') {
    $exists = Invoke-Psql 'postgres' "select 1 from pg_database where datname='$db';"
    if (-not $exists) { Invoke-Psql 'postgres' "create database $db owner nexus_migrator encoding 'UTF8' template template0;" | Out-Null }
    Invoke-Psql $db "revoke all on database $db from public; grant connect on database $db to nexus_app;" | Out-Null
}

$envFile = Join-Path $LocalDir 'env.ps1'
@"
# Generated by scripts/setup-local-db.ps1 - git-ignored, contains secrets. Load with:  . ./.local/env.ps1
`$env:DB_URL            = 'jdbc:postgresql://127.0.0.1:$Port/nexus_private_demo'
`$env:TEST_DB_URL       = 'jdbc:postgresql://127.0.0.1:$Port/nexus_private_test'
`$env:DB_USERNAME       = 'nexus_app'
`$env:DB_PASSWORD       = '$($secrets.app)'
`$env:MIGRATION_USER    = 'nexus_migrator'
`$env:MIGRATION_PASSWORD = '$($secrets.migrator)'
`$env:NEXUS_DEMO_SIGNING_KEY = '$($secrets.signingKey)'
`$env:SERVER_PORT       = '18080'
"@ | Set-Content -Path $envFile -Encoding ascii

Write-Host "Ready. Cluster: $dataDir (port $Port). Next:  . $envFile ; mvn verify"
