# Identity contract and ownership

This slice integrates only the framework for one account / one role onto main.
It adapts selected validation/error behavior from the tested Nexus demo; it does
not import the six-flow app or alter the scaffold baseline migration.

API prefix: /api/v1. Each profile has one role string BUYER|SELLER|SUPPORT|ADMIN,
seller_approved and a permissions array. Self-registration allows BUYER (default)
or SELLER with an application; never ADMIN/SUPPORT or self-approved status.

Planned endpoints: POST /auth/login, POST /auth/logout, POST /auth/register,
GET /me; GET/POST /me/seller-application; staff seller application review.
Thai later owns GET /operations/users and PUT /users/{id}/role. A role change
must reject self-change/direct SELLER assignment, retain an active Admin and
revoke target sessions. These are planned contracts, not TV1 implementations.

Ownership/order: TV1 API/error/validation/client; TV2 database/RBAC primitives;
TV3 authentication/session/shell; TV4 registration/applications; TV5 review;
Thai user administration. No wallet, payment, catalog, stock, cart, auction,
shipping or Stitch gallery implementation belongs in these slices.

TV1 checks: BE mvn -B verify; FE npm ci, npm run lint, npm run typecheck,
npm test, npm run build. They test the framework only, not account UAT.
Use the existing README and environment examples; do not copy real secrets.
All patches are prepared centrally with AI assistance. Each teammate must review
their own patch and tests, then commit using their actual identity. Patch files
contain no forged original author/timestamps. Do not claim manual authorship
or independent UAT that did not happen.
