-- Migration: Identity account users, roles and single mandatory role FK
-- Product decision: every account has EXACTLY ONE role (BUYER, SELLER, SUPPORT, ADMIN).
-- Many accounts may share a role (role_id is NOT unique).

CREATE TABLE identity.roles (
    id UUID DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT clock_timestamp() NOT NULL,
    CONSTRAINT roles_code_uq UNIQUE (code),
    CONSTRAINT roles_code_format CHECK (code ~ '^[A-Z][A-Z0-9_]*$')
);

-- Seed four standard roles
INSERT INTO identity.roles (id, code, name, description) VALUES
    ('00000000-0000-0000-0000-000000000001', 'BUYER', 'Buyer', 'Standard retail buyer account'),
    ('00000000-0000-0000-0000-000000000002', 'SELLER', 'Seller', 'Merchant seller account with onboarding gate'),
    ('00000000-0000-0000-0000-000000000003', 'SUPPORT', 'Support Staff', 'Operations and customer support officer'),
    ('00000000-0000-0000-0000-000000000004', 'ADMIN', 'Administrator', 'Platform system administrator');

CREATE TABLE identity.users (
    id UUID DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    delivery_address TEXT,
    password_hash VARCHAR(255) NOT NULL,
    status VARCHAR(32) DEFAULT 'ACTIVE' NOT NULL,
    role_id UUID NOT NULL,
    seller_approved_at TIMESTAMPTZ,
    version INTEGER DEFAULT 1 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT clock_timestamp() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT clock_timestamp() NOT NULL,
    CONSTRAINT users_status_check CHECK (status IN ('ACTIVE', 'DISABLED', 'DELETED')),
    CONSTRAINT users_version_check CHECK (version > 0),
    CONSTRAINT users_role_fk FOREIGN KEY (role_id) REFERENCES identity.roles (id) ON DELETE RESTRICT
);

-- Case-insensitive unique account email
CREATE UNIQUE INDEX users_email_lower_uidx ON identity.users (lower(email));

-- Safe indexes for role lookup and status filtering
CREATE INDEX users_by_role ON identity.users (role_id);
CREATE INDEX users_by_status ON identity.users (status);
