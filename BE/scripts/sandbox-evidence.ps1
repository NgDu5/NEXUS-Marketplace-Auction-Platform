param([string]$Database = 'nexus_private_r2', [string]$Out = '..\.local\sandbox-transactions.md')
$be = Split-Path $PSScriptRoot -Parent
. (Join-Path $be '.local\env.ps1')
$port = (Get-Content (Join-Path $be '.local\port.txt')).Trim(); $env:PGPASSWORD = $env:DB_PASSWORD; $env:PGCLIENTENCODING = 'UTF8'
$psql = foreach ($d in $env:NEXUS_PG_BIN, $env:PG_BIN) { if ($d -and (Test-Path (Join-Path $d 'psql.exe'))) { Join-Path $d 'psql.exe'; break } }
if (-not $psql) { $psql = (Get-Command psql.exe -ErrorAction SilentlyContinue).Source }
if (-not $psql) { throw 'psql not found: set NEXUS_PG_BIN (or PG_BIN) to the PostgreSQL bin folder or add it to PATH.' }
function Q($sql) { & $psql -X -h 127.0.0.1 -p $port -U $env:DB_USERNAME -d $Database -c $sql 2>&1 | Out-String }
$mask = "left(merchant_reference,5)||'..'||right(merchant_reference,6)"
$text = @()
$text += "# VNPAY sandbox - transactions in database $Database (snapshot $(Get-Date -Format 's'))"
$text += ''
$text += 'Provider: real VNPAY **sandbox** (sandbox.vnpayment.vn), merchant TmnCode masked. References masked (first 5 + last 6). No tokens, cards, OTP or secrets.'
$text += ''
$text += '## Wallet top-ups (provider_mode = SANDBOX)'
$text += '```'
$text += Q "select $mask ref, status, amount, confirmed_amount, provider_transaction_id vnp_transaction_no, to_char(initiated_at,'HH24:MI:SS') created, to_char(verified_at,'HH24:MI:SS') settled, case when reconciliation_note like 'VNPAY querydr%' then 'QUERYDR (reconciliation)' when status='SUCCEEDED' or status='FAILED' then 'IPN' else '-' end settled_by from wallet_topups where provider_mode='SANDBOX' order by initiated_at"
$text += '```'
$text += '## Order payments (provider_mode = SANDBOX)'
$text += '```'
$text += Q "select $mask ref, p.status, requested_amount, confirmed_amount, provider_transaction_id vnp_transaction_no, to_char(initiated_at,'HH24:MI:SS') created, to_char(verified_at,'HH24:MI:SS') settled, case when reconciliation_note like 'VNPAY querydr%' then 'QUERYDR (reconciliation)' when p.status in ('SUCCEEDED','FAILED') then 'IPN' else '-' end settled_by, (select status from orders o where o.id=p.order_id) order_status from payments p where provider_mode='SANDBOX' order by initiated_at"
$text += '```'
$text += '## Money integrity (whole database)'
$text += '```'
$text += Q "select (select count(*) from wallet_ledger l join wallet_topups t on t.id=l.topup_id where t.provider_mode='SANDBOX' and l.entry_type='CREDIT') credits_for_sandbox_topups, (select count(*) from wallet_ledger l join payments p on p.id=l.payment_id where p.provider_mode='SANDBOX') wallet_rows_for_sandbox_order_payments, (select count(*) from wallet_topups where provider_mode='SANDBOX' and status='SUCCEEDED') succeeded_sandbox_topups, (select count(*) from (select provider_transaction_id from payments where provider_mode='SANDBOX' and provider_transaction_id is not null group by 1 having count(*)>1) d) duplicate_order_transactions, (select count(*) from (select transaction_id from provider_transactions where provider_mode='SANDBOX' group by 1 having count(*)>1) d) duplicate_provider_transactions"
$text += '```'
$text += '## Wallets that received sandbox top-ups: balance = sum of the append-only ledger = balance_after of the last entry'
$text += '```'
$text += Q "select w.id is not null as wallet, w.balance, (select coalesce(sum(case when l.entry_type='CREDIT' then l.amount else -l.amount end),0) from wallet_ledger l where l.wallet_id=w.id) ledger_sum, (select l.balance_after from wallet_ledger l where l.wallet_id=w.id order by l.seq desc limit 1) last_balance_after, (select count(*) from wallet_ledger l where l.wallet_id=w.id) ledger_rows from wallets w where w.id in (select wallet_id from wallet_topups where provider_mode='SANDBOX')"
$text += '```'
New-Item -ItemType Directory -Force (Split-Path (Join-Path $PSScriptRoot $Out)) | Out-Null
$text | Set-Content (Join-Path $PSScriptRoot $Out) -Encoding UTF8
"written " + (Resolve-Path (Join-Path $PSScriptRoot $Out))
