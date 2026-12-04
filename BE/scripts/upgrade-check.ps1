param([int]$AppPort = 38090, [switch]$KeepDb)
$ErrorActionPreference = 'Stop'
$be = Split-Path $PSScriptRoot -Parent
. (Join-Path $be '.local\env.ps1')
$secrets = Get-Content (Join-Path $be '.local\secrets.json') -Raw | ConvertFrom-Json
$port = [int](Get-Content (Join-Path $be '.local\port.txt'))
$psql = foreach ($d in $env:NEXUS_PG_BIN, $env:PG_BIN) { if ($d -and (Test-Path (Join-Path $d 'psql.exe'))) { Join-Path $d 'psql.exe'; break } }
if (-not $psql) { $psql = (Get-Command psql.exe -ErrorAction SilentlyContinue).Source }
if (-not $psql) { throw 'psql not found: set NEXUS_PG_BIN (or PG_BIN) to the PostgreSQL bin folder or add it to PATH.' }
$java = if ($env:JAVA_HOME -and (Test-Path (Join-Path $env:JAVA_HOME 'bin\java.exe'))) { Join-Path $env:JAVA_HOME 'bin\java.exe' } else { (Get-Command java -ErrorAction SilentlyContinue).Source }
if (-not $java) { throw 'Java 21+ not found: set JAVA_HOME or add java to PATH.' }
$jar = Get-ChildItem (Join-Path $be 'target') -Filter 'platform-*.jar' | Where-Object { $_.Name -notlike '*original*' } | Sort-Object LastWriteTime -Descending | Select-Object -First 1
$db = 'nexus_upgrade_check'
$log = Join-Path $be ('.local\upgrade-check-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.log')
New-Item -ItemType Directory -Force (Split-Path $log) | Out-Null
Set-Content $log "# upgrade-check $(Get-Date -Format s)"
function Say($t) { Write-Host $t; Add-Content $log $t }
$env:PGCLIENTENCODING = 'UTF8'
function Sql([string]$database, [string]$sql, [string]$user = 'nexus_admin', [string]$pw = $secrets.admin) {
    $env:PGPASSWORD = $pw
    $out = $sql | & $psql -X -A -t -v ON_ERROR_STOP=1 -h 127.0.0.1 -p $port -U $user -d $database 2>&1
    if ($LASTEXITCODE) { throw "psql failed: $out" }
    $out
}
function Migrate([string]$target) {
    $env:DB_URL = "jdbc:postgresql://127.0.0.1:$port/$db"; $env:SERVER_PORT = "$AppPort"
    if ($target) { $env:SPRING_FLYWAY_TARGET = $target } else { Remove-Item Env:SPRING_FLYWAY_TARGET -ErrorAction SilentlyContinue }
    $out = Join-Path $env:TEMP "upgrade-check-$([guid]::NewGuid()).log"
    $p = Start-Process -FilePath $java -ArgumentList @('-jar', $jar.FullName) -RedirectStandardOutput $out -RedirectStandardError "$out.err" -PassThru -WindowStyle Hidden
    $deadline = (Get-Date).AddSeconds(90); $ok = $false
    while ((Get-Date) -lt $deadline -and -not $p.HasExited) {
        try { if ((Invoke-WebRequest "http://127.0.0.1:$AppPort/actuator/health" -UseBasicParsing -TimeoutSec 2).StatusCode -eq 200) { $ok = $true; break } } catch { Start-Sleep 1 }
    }
    if (-not $p.HasExited) { Stop-Process -Id $p.Id -Force }
    $text = (Get-Content $out -Raw -ErrorAction SilentlyContinue) + (Get-Content "$out.err" -Raw -ErrorAction SilentlyContinue)
    Remove-Item $out, "$out.err" -ErrorAction SilentlyContinue
    [pscustomobject]@{ Started = $ok; Log = $text }
}

if (-not (Sql 'postgres' "select 1 from pg_database where datname='$db';")) { Sql 'postgres' "create database $db owner nexus_migrator encoding 'UTF8' template template0;" | Out-Null }
Sql $db "revoke all on database $db from public; grant connect on database $db to nexus_app;" | Out-Null
Say "1. baseline: migrate $db to Flyway version 16"
$r = Migrate '16'
$ver = Sql $db "select max(version::int) from flyway_schema_history where success;" 'nexus_migrator' $secrets.migrator
Say "   started=$($r.Started) flyway version=$ver"
if ("$ver".Trim() -ne '16') { Say $r.Log; throw 'baseline migration did not reach V16' }

Say '2. seed baseline data (an account with BUYER+SELLER, an account with no role) as the migration user'
$ids = Sql $db @"
with b as (select id from roles where code='BUYER'), s as (select id from roles where code='SELLER'),
 u1 as (insert into users(id,email,password_hash,full_name,phone,status) select gen_random_uuid(),'multi@upgrade.invalid',(select password_hash from users where email='buyer-a@nexus-demo.invalid'),'Multi Role','0900000071','ACTIVE' returning id),
 u2 as (insert into users(id,email,password_hash,full_name,phone,status) select gen_random_uuid(),'norole@upgrade.invalid',(select password_hash from users where email='buyer-a@nexus-demo.invalid'),'No Role','0900000072','ACTIVE' returning id),
 ur as (insert into user_roles(user_id,role_id) select u1.id,b.id from u1,b union all select u1.id,s.id from u1,s)
select (select id from u1) || ',' || (select id from u2);
"@ 'nexus_migrator' $secrets.migrator
$multi, $none = ("$ids".Trim() -split ',')
$demoBefore = Sql $db "select u.email, string_agg(r.code, '+' order by r.code) from users u join user_roles ur on ur.user_id=u.id join roles r on r.id=ur.role_id where u.email like '%@nexus-demo.invalid' group by u.email order by 1;" 'nexus_migrator' $secrets.migrator
Say "   multi-role user $multi ; role-less user $none"
Say "   demo fixtures before (multi-role in the baseline):"; $demoBefore | ForEach-Object { Say "     $_" }

Say '3. migrate to the latest: V17 must abort and name the accounts'
$r = Migrate ''
$ver = Sql $db "select max(version::int) from flyway_schema_history where success;" 'nexus_migrator' $secrets.migrator
$named = ($r.Log -match [regex]::Escape($multi)) -and ($r.Log -match [regex]::Escape($none))
Say "   app started=$($r.Started) (expected False); flyway version still $ver (expected 16); log names both ids: $named"
if ($r.Started -or "$ver".Trim() -ne '16' -or -not $named) { throw 'V17 did not abort as designed' }

Say '4. human resolution, then migrate again'
Sql $db "delete from user_roles where user_id='$multi' and role_id=(select id from roles where code='BUYER'); insert into user_roles(user_id,role_id) select '$none', id from roles where code='BUYER';" 'nexus_migrator' $secrets.migrator | Out-Null
$r = Migrate ''
$ver = Sql $db "select max(version::int) from flyway_schema_history where success;" 'nexus_migrator' $secrets.migrator
Say "   app started=$($r.Started) (expected True); flyway version $ver"
if (-not $r.Started) { Say $r.Log; throw 'upgrade failed after the human resolution' }
$checks = Sql $db @"
select 'accounts without role_id: ' || count(*) from users where role_id is null;
select 'user_roles table dropped: ' || (to_regclass('user_roles') is null);
select 'multi-role user now: ' || r.code from users u join roles r on r.id=u.role_id where u.id='$multi';
select 'demo mapping: ' || u.email || ' -> ' || r.code from users u join roles r on r.id=u.role_id where u.email like '%@nexus-demo.invalid' order by u.email;
select 'evidence rows: ' || count(*) || ' (user ids kept: ' || (select count(*) from account_role_migration m join users u on u.id=m.user_id) || ')' from account_role_migration;
select 'evidence of the multi-role user: ' || previous_roles::text || ' -> ' || assigned_role || ' by ' || rule from account_role_migration where user_id='$multi';
select 'wallets table present: ' || (to_regclass('wallets') is not null) || ', sku unique index present: ' || (to_regclass('products_sku_generated_unique') is not null);
"@ 'nexus_migrator' $secrets.migrator
$checks | ForEach-Object { Say "   $_" }
if (($checks -join "`n") -match 'without role_id: [1-9]') { throw 'some accounts have no role' }
if (-not $KeepDb) { Sql 'postgres' "drop database $db;" | Out-Null; Say "5. dropped $db (use -KeepDb to keep it)" }
Say 'UPGRADE CHECK PASS'
