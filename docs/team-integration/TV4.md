# TV4: atomic BUYER/SELLER registration and seller pending application

Scope: `POST /api/v1/auth/register` (BUYER by default, or SELLER with its application stored in the same transaction), and the applicant's own `GET/POST /api/v1/me/seller-application`.
Staff review (approve / reject) is TV5 and is not implemented here.

- A caller can only choose `accountType` BUYER or SELLER. `role`, `roles` and `status` in the body are refused (422); ADMIN/SUPPORT cannot be self-registered.
- A SELLER registration without an application, or a BUYER registration with one, is refused. An invalid application rolls the new account back.
- A pending SELLER keeps one role (SELLER), `seller_approved=false`, and receives no selling or buying permission; it can sign in and manage its profile and application.
- Migration `V20261021110000__identity_seller_applications.sql` adds `identity.seller_applications` (one pending application per account, decisions immutable, history cannot be deleted).
- Account history (`USER.REGISTER`, `SELLER_APPLICATION.SUBMITTED`) is appended to `identity.account_audit_logs`. No identity or bank number is written to it.

Adaptation note: the offline-kit patch 02 did not apply on top of TV3 (conflict in `AccountService.java`), so it was merged by hand: schema `identity`, a newer migration version, `AccountAuditRepository` instead of the kit's `AuditLog`, and `/auth/register` opened in `SecurityConfiguration`.

Checks run: BE `mvn -B verify` against a separate PostgreSQL test database (20 tests, `IdentityRegistrationTest` has 5). Not covered: cart, wallet and other commerce endpoints (they do not exist yet).
