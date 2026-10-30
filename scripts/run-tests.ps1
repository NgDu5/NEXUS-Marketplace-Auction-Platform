param([string]$Log = '.local\mvn-test.log', [string]$Args2 = 'test', [string]$TestDb = '')
$ErrorActionPreference = 'Continue'
Set-Location (Split-Path $PSScriptRoot -Parent)
. .\.local\env.ps1
if ($TestDb) { $env:TEST_DB_URL = ($env:TEST_DB_URL -replace '/[^/]+$', ('/' + $TestDb)) }
$env:SERVER_PORT = '38080'
if ($env:JAVA_HOME -and (Test-Path (Join-Path $env:JAVA_HOME 'bin'))) { $env:Path = "$env:JAVA_HOME\bin;$env:Path" }
mvn -B -ntp $Args2.Split(' ') *> $Log
"exit $LASTEXITCODE" | Add-Content $Log
