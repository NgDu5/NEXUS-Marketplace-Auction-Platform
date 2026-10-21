# TV5: staff application review; pickup details remain in the application until inventory integration

This is a scoped adaptation of the Nexus demo onto the scaffold, prepared centrally with AI assistance.
Review the patch and run the listed checks before committing under your own identity.
BE: mvn -B verify. TV2+ needs TEST_DB_URL/TEST_DB_USERNAME/TEST_DB_PASSWORD for a separate PostgreSQL test DB.
FE: npm ci; npm run lint; npm run typecheck; npm test; npm run build.
Do not use the running demo DB. No wallet, payments or other commerce flows are included.
The preparer's results are documented in the package validation report, not independently attributed to teammates.
