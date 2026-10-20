-- Development Fixtures: Scoped fake accounts for local development and non-production testing.
-- NEVER SEED AN ACTUAL PERSON'S PASSWORD. Uses dummy development bcrypt hashes.
-- Strictly NO wallet tables or wallet balances.

INSERT INTO identity.users (id, email, full_name, phone, delivery_address, password_hash, status, role_id, seller_approved_at)
VALUES
    -- Admin account (Active administrator with RBAC management rights)
    ('10000000-0000-0000-0000-000000000001', 'admin@nexus.local', 'Nexus Platform Admin', '0900000001', '123 Nexus Admin HQ, District 1, HCMC',
     '$2a$10$7EqJtq98hPqEX7fNZaFWoO0LbgP8oR8pM2e0M1fG2h3j4k5l6m7n8', 'ACTIVE',
     '00000000-0000-0000-0000-000000000004', NULL),

    -- Support account
    ('10000000-0000-0000-0000-000000000002', 'support@nexus.local', 'Nexus Support Lead', '0900000002', '123 Nexus Support Hub, District 3, HCMC',
     '$2a$10$7EqJtq98hPqEX7fNZaFWoO0LbgP8oR8pM2e0M1fG2h3j4k5l6m7n8', 'ACTIVE',
     '00000000-0000-0000-0000-000000000003', NULL),

    -- Approved Seller account
    ('10000000-0000-0000-0000-000000000003', 'seller@nexus.local', 'Nexus Verified Store', '0900000003', '456 Merchant Blvd, District 7, HCMC',
     '$2a$10$7EqJtq98hPqEX7fNZaFWoO0LbgP8oR8pM2e0M1fG2h3j4k5l6m7n8', 'ACTIVE',
     '00000000-0000-0000-0000-000000000002', clock_timestamp() - interval '30 days'),

    -- Pending Seller account (seller_approved_at is NULL - gated from merchant actions)
    ('10000000-0000-0000-0000-000000000004', 'pending-seller@nexus.local', 'Nexus Pending Applicant', '0900000004', '789 Onboarding Rd, Thu Duc City, HCMC',
     '$2a$10$7EqJtq98hPqEX7fNZaFWoO0LbgP8oR8pM2e0M1fG2h3j4k5l6m7n8', 'ACTIVE',
     '00000000-0000-0000-0000-000000000002', NULL),

    -- Buyer account (Single-role buyer)
    ('10000000-0000-0000-0000-000000000005', 'buyer@nexus.local', 'Nexus Standard Buyer', '0900000005', '321 Residential Way, Binh Thanh, HCMC',
     '$2a$10$7EqJtq98hPqEX7fNZaFWoO0LbgP8oR8pM2e0M1fG2h3j4k5l6m7n8', 'ACTIVE',
     '00000000-0000-0000-0000-000000000001', NULL)
ON CONFLICT (id) DO NOTHING;
