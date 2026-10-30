-- Single-role accounts (product decision 19/10/2026): every account has EXACTLY ONE role (BUYER, SELLER, SUPPORT or ADMIN). Many accounts may share a role,
-- so users.role_id carries no UNIQUE. roles / permissions / role_permissions stay as data (RBAC is still administered, not hard-coded). V1..V16 are untouched.
-- A SELLER account is created by the seller sign-up flow and can only manage its profile and its application until staff approve it (users.seller_approved_at);
-- approving a seller no longer adds BUYER. A seller or staff account never buys, bids or tops up a wallet: those permissions belong to BUYER only.

-- ---- structure first (PostgreSQL refuses ALTER TABLE on a table with pending deferred trigger events, so every ALTER of users/permissions comes before any UPDATE) ----
ALTER TABLE users ADD COLUMN role_id uuid;
ALTER TABLE users ADD COLUMN seller_approved_at timestamptz;
ALTER TABLE permissions ADD COLUMN seller_gated boolean NOT NULL DEFAULT false;

-- ---- 1. every existing account gets its single role ----
-- Demo identities are mapped explicitly (history keeps pointing at the same user ids; nothing is deleted or renumbered):
--   admin -> ADMIN, support -> SUPPORT, seller-a / seller-b -> SELLER (they used to hold SELLER + BUYER), buyer-a / buyer-b -> BUYER.
UPDATE users u SET role_id = m.role_id
FROM (VALUES
  (md5('u:admin')::uuid,    md5('role:ADMIN')::uuid),
  (md5('u:support')::uuid,  md5('role:SUPPORT')::uuid),
  (md5('u:seller-a')::uuid, md5('role:SELLER')::uuid),
  (md5('u:seller-b')::uuid, md5('role:SELLER')::uuid),
  (md5('u:buyer-a')::uuid,  md5('role:BUYER')::uuid),
  (md5('u:buyer-b')::uuid,  md5('role:BUYER')::uuid)) AS m(user_id, role_id)
WHERE u.id = m.user_id;

-- Any other account with exactly one role simply keeps it.
UPDATE users u SET role_id = (SELECT ur.role_id FROM user_roles ur WHERE ur.user_id = u.id)
WHERE u.role_id IS NULL AND (SELECT count(*) FROM user_roles ur WHERE ur.user_id = u.id) = 1;

-- Accounts that held several roles (or none) and are not in the mapping above are NOT guessed: the migration stops and names them, so a person decides.
DO $$
DECLARE unresolved text;
BEGIN
  SELECT string_agg(id::text, ', ' ORDER BY id) INTO unresolved FROM users WHERE role_id IS NULL;
  IF unresolved IS NOT NULL THEN
    RAISE EXCEPTION 'Accounts without one clear role (leave exactly one role in user_roles for each, then re-run): %', unresolved;
  END IF;
END $$;

-- The audit trail of this decision (no secrets): who held what, and what they hold now.
CREATE TABLE account_role_migration (
  user_id uuid NOT NULL PRIMARY KEY,
  previous_roles text[] NOT NULL,
  assigned_role text NOT NULL,
  rule text NOT NULL,
  migrated_at timestamptz DEFAULT clock_timestamp() NOT NULL
);
INSERT INTO account_role_migration(user_id, previous_roles, assigned_role, rule)
SELECT u.id,
       coalesce((SELECT array_agg(r.code ORDER BY r.code) FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = u.id), '{}'),
       (SELECT code FROM roles WHERE id = u.role_id),
       CASE WHEN u.id IN (md5('u:admin')::uuid, md5('u:support')::uuid, md5('u:seller-a')::uuid, md5('u:seller-b')::uuid, md5('u:buyer-a')::uuid, md5('u:buyer-b')::uuid)
            THEN 'explicit demo-identity mapping' ELSE 'account already had exactly one role' END
FROM users u;
CREATE TRIGGER immutable_account_role_migration BEFORE UPDATE OR DELETE ON account_role_migration FOR EACH ROW EXECUTE FUNCTION deny_history_change();
GRANT SELECT ON account_role_migration TO nexus_app;

-- A seller account that existed before is considered approved from the moment it was approved (or created, for the fixture shops).
UPDATE users u SET seller_approved_at = coalesce((SELECT a.decided_at FROM seller_applications a WHERE a.user_id = u.id AND a.status = 'APPROVED' ORDER BY a.decided_at DESC LIMIT 1), u.created_at)
WHERE u.role_id = md5('role:SELLER')::uuid;

-- ---- 2. permissions: who may act before a seller is approved, and what moves between roles ----
-- Everything a seller does to SELL needs an approved seller; the profile and the application itself do not. (The gate only applies to the SELLER role.)
UPDATE permissions SET seller_gated = true
WHERE code IN ('ADDRESS.MANAGE', 'AUCTION.CREATE', 'AUCTION.LIST', 'AUCTION.UPDATE', 'AUCTION.VIEW', 'AUCTION.VIEW_BID_HISTORY', 'CASE.RESPOND', 'INVENTORY.ADJUST', 'INVOICE.VIEW', 'MEDIA.UPLOAD', 'ORDER.LIST',
              'ORDER.PREPARE', 'ORDER.VIEW', 'PAYABLE.VIEW', 'PRODUCT.CREATE', 'PRODUCT.LIST', 'PRODUCT.UPDATE', 'PRODUCT.VIEW', 'SHIPPING.CREATE_SHIPMENT', 'SHIPPING.QUOTE', 'SHIPPING.VIEW_SHIPMENT');

INSERT INTO permissions(id, code, description) VALUES
 (md5('permission:WALLET.VIEW')::uuid,  'WALLET.VIEW',  'Buyer reads the internal demo wallet (balance and ledger)'),
 (md5('permission:WALLET.TOPUP')::uuid, 'WALLET.TOPUP', 'Buyer tops up the internal demo wallet through VNPAY sandbox'),
 (md5('permission:WALLET.PAY')::uuid,   'WALLET.PAY',   'Buyer pays one order from the wallet balance');
INSERT INTO role_permissions(role_id, permission_id) VALUES
 (md5('role:BUYER')::uuid, md5('permission:WALLET.VIEW')::uuid),
 (md5('role:BUYER')::uuid, md5('permission:WALLET.TOPUP')::uuid),
 (md5('role:BUYER')::uuid, md5('permission:WALLET.PAY')::uuid);

-- The seller application belongs to the SELLER account now (a buyer cannot apply: they register a separate seller account); sellers manage their pickup addresses in the address book.
DELETE FROM role_permissions WHERE role_id = md5('role:BUYER')::uuid AND permission_id = md5('permission:SELLER_APPLICATION.SUBMIT')::uuid;
INSERT INTO role_permissions(role_id, permission_id) VALUES
 (md5('role:SELLER')::uuid, md5('permission:SELLER_APPLICATION.SUBMIT')::uuid),
 (md5('role:SELLER')::uuid, md5('permission:ADDRESS.MANAGE')::uuid);

-- Fire the deferred guards now (every account has its role at this point) so the structural changes below start with no pending trigger events.
SET CONSTRAINTS ALL IMMEDIATE;
SET CONSTRAINTS ALL DEFERRED;

-- ---- 3. the column is mandatory and points at roles ----
ALTER TABLE users ALTER COLUMN role_id SET NOT NULL;
ALTER TABLE users ADD CONSTRAINT users_role_fk FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX users_by_role ON users (role_id);

-- ---- 4. the permission check and the last-admin guard read users.role_id ----
CREATE OR REPLACE FUNCTION user_has_permission(p_user uuid, p_permission text)
RETURNS boolean LANGUAGE sql STABLE SET search_path=public,pg_catalog AS $$
 SELECT EXISTS (
  SELECT 1 FROM users u JOIN roles r ON r.id=u.role_id JOIN role_permissions rp ON rp.role_id=r.id
  JOIN permissions p ON p.id=rp.permission_id
  WHERE u.id=p_user AND u.status='ACTIVE' AND r.is_active AND p.is_active AND p.code=p_permission
    AND (NOT p.seller_gated OR r.code<>'SELLER' OR u.seller_approved_at IS NOT NULL)
 );
$$;

CREATE OR REPLACE FUNCTION guard_last_admin() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 PERFORM 1 FROM roles WHERE code='ADMIN' FOR UPDATE;
 IF NOT EXISTS(SELECT 1 FROM users u JOIN roles r ON r.id=u.role_id
    WHERE u.status='ACTIVE' AND r.code='ADMIN' AND r.is_active
    AND user_has_permission(u.id,'ROLE.UPDATE') AND user_has_permission(u.id,'USER.ASSIGN_ROLE'))
 THEN RAISE EXCEPTION 'Must retain an active administrator with RBAC management rights'; END IF;
 RETURN NULL;
END $$;

-- ---- 5. the multi-role table is gone (its constraint trigger goes with it) ----
DROP TABLE user_roles;
