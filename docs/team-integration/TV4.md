# TV4: buyer/seller registration UI and pending account restrictions

Scope: the registration page for buyers and sellers (`#/register`, `#/register?type=seller`) and the seller application page that shows the pending/rejected state to a signed-in seller.
No role selector; the seller form carries the application fields. Staff review of applications is TV5.

Checks run: `npm ci`, `npm run lint`, `npm run typecheck`, `npm test` (15 tests), `npm run build`, all PASS. These are component tests; no browser end-to-end run across FE, BE and database was done for this branch.
Backend contract: see `docs/team-integration/TV4.md` in the BE repository.
