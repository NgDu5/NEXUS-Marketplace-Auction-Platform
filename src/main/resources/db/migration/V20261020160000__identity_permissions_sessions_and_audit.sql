-- Migration: Data-driven permissions, role_permissions, auth sessions and account audit history
-- Enforces data-driven RBAC where every account has a single role.
-- Evaluates seller_gated permissions against users.seller_approved_at.

CREATE TABLE identity.permissions (
    id UUID DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    code VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    seller_gated BOOLEAN DEFAULT false NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT clock_timestamp() NOT NULL
);

CREATE TABLE identity.role_permissions (
    role_id UUID NOT NULL REFERENCES identity.roles (id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES identity.permissions (id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT clock_timestamp() NOT NULL,
    PRIMARY KEY (role_id, permission_id)
);

-- Revocable auth session persistence
CREATE TABLE identity.auth_sessions (
    id UUID DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES identity.users (id) ON DELETE CASCADE,
    refresh_token_hash TEXT NOT NULL UNIQUE,
    issued_at TIMESTAMPTZ DEFAULT clock_timestamp() NOT NULL,
    last_seen_at TIMESTAMPTZ DEFAULT clock_timestamp() NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    version INTEGER DEFAULT 1 NOT NULL CHECK (version > 0),
    CONSTRAINT auth_sessions_check CHECK (expires_at > issued_at AND (revoked_at IS NULL OR revoked_at >= issued_at))
);

CREATE INDEX auth_sessions_user_id_idx ON identity.auth_sessions (user_id);
CREATE INDEX auth_sessions_active_idx ON identity.auth_sessions (user_id) WHERE revoked_at IS NULL;

-- Minimal audit history needed by account operations
CREATE TABLE identity.account_audit_logs (
    id UUID DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    user_id UUID REFERENCES identity.users (id) ON DELETE SET NULL,
    actor_id UUID,
    action VARCHAR(50) NOT NULL,
    old_state TEXT,
    new_state TEXT,
    reason TEXT,
    occurred_at TIMESTAMPTZ DEFAULT clock_timestamp() NOT NULL
);

CREATE INDEX account_audit_user_idx ON identity.account_audit_logs (user_id);

-- Shared SQL function for permission check including seller gate
CREATE OR REPLACE FUNCTION identity.user_has_permission(p_user uuid, p_permission text)
RETURNS boolean LANGUAGE sql STABLE AS $$
 SELECT EXISTS (
  SELECT 1 FROM identity.users u
  JOIN identity.roles r ON r.id = u.role_id
  JOIN identity.role_permissions rp ON rp.role_id = r.id
  JOIN identity.permissions p ON p.id = rp.permission_id
  WHERE u.id = p_user AND u.status = 'ACTIVE' AND r.is_active AND p.is_active AND p.code = p_permission
    AND (NOT p.seller_gated OR r.code <> 'SELLER' OR u.seller_approved_at IS NOT NULL)
 );
$$;

-- Last-active-admin safety primitive (guard_last_admin)
CREATE OR REPLACE FUNCTION identity.guard_last_admin() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 PERFORM 1 FROM identity.roles WHERE code = 'ADMIN' FOR UPDATE;
 IF NOT EXISTS (
  SELECT 1 FROM identity.users u
  JOIN identity.roles r ON r.id = u.role_id
  WHERE u.status = 'ACTIVE' AND r.code = 'ADMIN' AND r.is_active
    AND identity.user_has_permission(u.id, 'ROLE.UPDATE')
    AND identity.user_has_permission(u.id, 'USER.ASSIGN_ROLE')
 ) THEN
  RAISE EXCEPTION 'Must retain an active administrator with RBAC management rights';
 END IF;
 RETURN NULL;
END;
$$;

CREATE TRIGGER guard_last_admin_on_users
AFTER UPDATE OR DELETE ON identity.users
FOR EACH STATEMENT EXECUTE FUNCTION identity.guard_last_admin();

CREATE TRIGGER guard_last_admin_on_roles
AFTER UPDATE OR DELETE ON identity.roles
FOR EACH STATEMENT EXECUTE FUNCTION identity.guard_last_admin();

CREATE TRIGGER guard_last_admin_on_role_permissions
AFTER UPDATE OR DELETE ON identity.role_permissions
FOR EACH STATEMENT EXECUTE FUNCTION identity.guard_last_admin();

-- ---- Seed scoped reference permissions (no wallet tables or business logic) ----
INSERT INTO identity.permissions (code, description, seller_gated) VALUES
    ('ADDRESS.MANAGE', 'Manage address book', true),
    ('AUCTION.BID', 'Place bids on active auctions', false),
    ('AUCTION.CREATE', 'Create auction listings', true),
    ('AUCTION.LIST', 'List auction items', true),
    ('AUCTION.SUSPEND', 'Suspend auctions for administrative review', false),
    ('AUCTION.UPDATE', 'Update existing auctions', true),
    ('AUCTION.VIEW', 'View detailed auction information', true),
    ('AUCTION.VIEW_BID_HISTORY', 'View full auction bid history', true),
    ('AUDIT_LOG.VIEW', 'View administrative audit logs', false),
    ('CART.MANAGE', 'Manage buyer shopping cart', false),
    ('CASE.HANDLE', 'Handle customer service cases', false),
    ('CASE.MANAGE_ALL', 'Manage and resolve all platform cases', false),
    ('CASE.OPEN', 'Open customer dispute case', false),
    ('CASE.RESPOND', 'Respond to open dispute cases', true),
    ('CATEGORY.MANAGE', 'Manage product and catalog categories', false),
    ('CHECKOUT.START', 'Initiate order checkout', false),
    ('EVENT_LOG.VIEW', 'View system event log', false),
    ('INVENTORY.ADJUST', 'Adjust inventory and warehouse stock', true),
    ('INVOICE.VIEW', 'View order invoices', true),
    ('MEDIA.UPLOAD', 'Upload product and dispute media', true),
    ('ORDER.CANCEL', 'Cancel pending order', false),
    ('ORDER.LIST', 'List orders', true),
    ('ORDER.PREPARE', 'Prepare order for fulfillment', true),
    ('ORDER.VIEW', 'View order details', true),
    ('ORDER.VIEW_ALL', 'View all platform orders', false),
    ('PAYABLE.VIEW', 'View seller payout receivables', true),
    ('PAYMENT.REVIEW', 'Review flagged payments', false),
    ('PAYMENT.START', 'Initiate payment transaction', false),
    ('PAYOUT.APPROVE', 'Approve merchant payouts', false),
    ('PRODUCT.CREATE', 'Create product in catalog', true),
    ('PRODUCT.LIST', 'List products in catalog', true),
    ('PRODUCT.MODERATE', 'Moderate submitted products', false),
    ('PRODUCT.UPDATE', 'Update catalog product', true),
    ('PRODUCT.VIEW', 'View catalog product details', true),
    ('PROFILE.UPDATE', 'Update own account profile', false),
    ('PROFILE.VIEW', 'View own account profile', false),
    ('REFUND.APPROVE', 'Approve customer refunds', false),
    ('REFUND.REQUEST', 'Request order refund', false),
    ('ROLE.CREATE', 'Create RBAC role', false),
    ('ROLE.DELETE', 'Delete RBAC role', false),
    ('ROLE.LIST', 'List RBAC roles', false),
    ('ROLE.UPDATE', 'Update RBAC role permissions', false),
    ('ROLE.VIEW', 'View RBAC role details', false),
    ('SELLER_APPLICATION.REVIEW', 'Review and decide seller applications', false),
    ('SELLER_APPLICATION.SUBMIT', 'Submit seller onboarding application', false),
    ('SHIPPING.CREATE_SHIPMENT', 'Create shipment fulfillment order', true),
    ('SHIPPING.QUOTE', 'Fetch shipping fee quote', true),
    ('SHIPPING.UPDATE_STATUS', 'Update shipping delivery status', false),
    ('SHIPPING.VIEW_SHIPMENT', 'View shipment tracking details', true),
    ('USER.ASSIGN_ROLE', 'Assign role to account user', false),
    ('USER.LIST', 'List platform account users', false),
    ('USER.UPDATE', 'Update account user status', false),
    ('USER.VIEW', 'View account user details', false);

-- Map reference permissions to roles according to SRS permission matrix
-- BUYER permissions
INSERT INTO identity.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM identity.roles r, identity.permissions p
WHERE r.code = 'BUYER' AND p.code IN (
    'ADDRESS.MANAGE', 'AUCTION.BID', 'AUCTION.LIST', 'AUCTION.VIEW', 'AUCTION.VIEW_BID_HISTORY',
    'CART.MANAGE', 'CASE.OPEN', 'CHECKOUT.START', 'INVOICE.VIEW', 'ORDER.CANCEL', 'ORDER.LIST',
    'ORDER.VIEW', 'PAYMENT.START', 'PRODUCT.LIST', 'PRODUCT.VIEW', 'PROFILE.UPDATE', 'PROFILE.VIEW',
    'SHIPPING.QUOTE', 'SHIPPING.VIEW_SHIPMENT'
);

-- SELLER permissions (contains seller_gated permissions active only when approved)
INSERT INTO identity.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM identity.roles r, identity.permissions p
WHERE r.code = 'SELLER' AND p.code IN (
    'ADDRESS.MANAGE', 'AUCTION.CREATE', 'AUCTION.LIST', 'AUCTION.UPDATE', 'AUCTION.VIEW',
    'AUCTION.VIEW_BID_HISTORY', 'CASE.RESPOND', 'INVENTORY.ADJUST', 'INVOICE.VIEW', 'MEDIA.UPLOAD',
    'ORDER.LIST', 'ORDER.PREPARE', 'ORDER.VIEW', 'PAYABLE.VIEW', 'PRODUCT.CREATE', 'PRODUCT.LIST',
    'PRODUCT.UPDATE', 'PRODUCT.VIEW', 'PROFILE.UPDATE', 'PROFILE.VIEW', 'SELLER_APPLICATION.SUBMIT',
    'SHIPPING.CREATE_SHIPMENT', 'SHIPPING.QUOTE', 'SHIPPING.VIEW_SHIPMENT'
);

-- SUPPORT permissions
INSERT INTO identity.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM identity.roles r, identity.permissions p
WHERE r.code = 'SUPPORT' AND p.code IN (
    'AUCTION.LIST', 'AUCTION.VIEW', 'AUCTION.VIEW_BID_HISTORY', 'CASE.HANDLE', 'EVENT_LOG.VIEW',
    'INVOICE.VIEW', 'ORDER.CANCEL', 'ORDER.LIST', 'ORDER.VIEW', 'PAYMENT.REVIEW', 'PRODUCT.LIST',
    'PRODUCT.MODERATE', 'PRODUCT.VIEW', 'PROFILE.UPDATE', 'PROFILE.VIEW', 'REFUND.REQUEST',
    'ROLE.LIST', 'ROLE.VIEW', 'SELLER_APPLICATION.REVIEW', 'SHIPPING.CREATE_SHIPMENT',
    'SHIPPING.QUOTE', 'SHIPPING.UPDATE_STATUS', 'SHIPPING.VIEW_SHIPMENT', 'USER.LIST',
    'USER.UPDATE', 'USER.VIEW'
);

-- ADMIN permissions (all operational and administrative permissions)
INSERT INTO identity.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM identity.roles r, identity.permissions p
WHERE r.code = 'ADMIN' AND p.code IN (
    'AUCTION.CREATE', 'AUCTION.LIST', 'AUCTION.SUSPEND', 'AUCTION.UPDATE', 'AUCTION.VIEW',
    'AUCTION.VIEW_BID_HISTORY', 'AUDIT_LOG.VIEW', 'CASE.HANDLE', 'CASE.MANAGE_ALL', 'CATEGORY.MANAGE',
    'EVENT_LOG.VIEW', 'INVENTORY.ADJUST', 'INVOICE.VIEW', 'MEDIA.UPLOAD', 'ORDER.CANCEL',
    'ORDER.LIST', 'ORDER.PREPARE', 'ORDER.VIEW', 'ORDER.VIEW_ALL', 'PAYMENT.REVIEW',
    'PAYOUT.APPROVE', 'PRODUCT.CREATE', 'PRODUCT.LIST', 'PRODUCT.MODERATE', 'PRODUCT.UPDATE',
    'PRODUCT.VIEW', 'PROFILE.UPDATE', 'PROFILE.VIEW', 'REFUND.APPROVE', 'REFUND.REQUEST',
    'ROLE.CREATE', 'ROLE.DELETE', 'ROLE.LIST', 'ROLE.UPDATE', 'ROLE.VIEW',
    'SELLER_APPLICATION.REVIEW', 'SHIPPING.CREATE_SHIPMENT', 'SHIPPING.QUOTE',
    'SHIPPING.UPDATE_STATUS', 'SHIPPING.VIEW_SHIPMENT', 'USER.ASSIGN_ROLE', 'USER.LIST',
    'USER.UPDATE', 'USER.VIEW'
);
