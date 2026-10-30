-- Business audit 2026-10-15, slice 2b (NX-07): seller registration on top of the one shared account, approved by staff.
-- A buyer submits an application; staff APPROVE (grants SELLER next to BUYER, provisions the shop's pickup address) or REJECT with a
-- reason; a rejected applicant may submit again. Only one pending and one approved application per user; history is never rewritten.

CREATE TABLE seller_applications (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid NOT NULL,
  status text NOT NULL CHECK (status IN ('SUBMITTED', 'APPROVED', 'REJECTED')),
  applicant_type text NOT NULL CHECK (applicant_type IN ('INDIVIDUAL', 'HOUSEHOLD', 'BUSINESS')),
  shop_name text NOT NULL,
  legal_name text,
  tax_code text,
  identity_number text,
  contact_name text NOT NULL,
  contact_phone text NOT NULL,
  pickup_address text NOT NULL,
  payout_bank text NOT NULL,
  payout_account_name text NOT NULL,
  payout_account_number text NOT NULL,
  note text,
  request_hash text NOT NULL CHECK (request_hash ~ '^[0-9a-f]{64}$'),
  submitted_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  decided_at timestamptz,
  decided_by uuid,
  decision_reason text,
  version integer DEFAULT 1 NOT NULL CHECK (version > 0),
  CHECK (length(btrim(shop_name)) > 1 AND length(btrim(contact_name)) > 1 AND length(btrim(pickup_address)) > 9),
  CHECK ((applicant_type = 'INDIVIDUAL' AND identity_number IS NOT NULL)
      OR (applicant_type IN ('HOUSEHOLD', 'BUSINESS') AND tax_code IS NOT NULL AND legal_name IS NOT NULL)),
  CHECK ((status = 'SUBMITTED' AND decided_at IS NULL AND decided_by IS NULL)
      OR (status IN ('APPROVED', 'REJECTED') AND decided_at IS NOT NULL AND decided_by IS NOT NULL)),
  CHECK (status <> 'REJECTED' OR decision_reason IS NOT NULL)
);
ALTER TABLE seller_applications ADD CONSTRAINT seller_applications_fk1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE seller_applications ADD CONSTRAINT seller_applications_fk2 FOREIGN KEY (decided_by) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE UNIQUE INDEX seller_applications_one_pending ON seller_applications(user_id) WHERE status = 'SUBMITTED';
CREATE UNIQUE INDEX seller_applications_one_approved ON seller_applications(user_id) WHERE status = 'APPROVED';
CREATE INDEX seller_applications_queue ON seller_applications(status, submitted_at);
CREATE TRIGGER retain_seller_applications BEFORE DELETE ON seller_applications FOR EACH ROW EXECUTE FUNCTION deny_history_change();

-- Only the decision may be written, and only once.
CREATE FUNCTION guard_seller_application() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF OLD.status <> 'SUBMITTED' THEN RAISE EXCEPTION 'A decided seller application is immutable'; END IF;
 IF ROW(NEW.id,NEW.user_id,NEW.applicant_type,NEW.shop_name,NEW.legal_name,NEW.tax_code,NEW.identity_number,NEW.contact_name,NEW.contact_phone,NEW.pickup_address,NEW.payout_bank,NEW.payout_account_name,NEW.payout_account_number,NEW.note,NEW.request_hash,NEW.submitted_at)
    IS DISTINCT FROM ROW(OLD.id,OLD.user_id,OLD.applicant_type,OLD.shop_name,OLD.legal_name,OLD.tax_code,OLD.identity_number,OLD.contact_name,OLD.contact_phone,OLD.pickup_address,OLD.payout_bank,OLD.payout_account_name,OLD.payout_account_number,OLD.note,OLD.request_hash,OLD.submitted_at)
   THEN RAISE EXCEPTION 'Seller application content is immutable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER state_seller_applications BEFORE UPDATE ON seller_applications FOR EACH ROW EXECUTE FUNCTION guard_seller_application();

GRANT SELECT, INSERT, UPDATE ON seller_applications TO nexus_app;

INSERT INTO permissions(id,code,description) VALUES
 (md5('permission:SELLER_APPLICATION.SUBMIT')::uuid,'SELLER_APPLICATION.SUBMIT','Submit own seller application'),
 (md5('permission:SELLER_APPLICATION.REVIEW')::uuid,'SELLER_APPLICATION.REVIEW','Approve or reject seller applications');
INSERT INTO role_permissions(role_id,permission_id) VALUES
 (md5('role:BUYER')::uuid,md5('permission:SELLER_APPLICATION.SUBMIT')::uuid),
 (md5('role:SUPPORT')::uuid,md5('permission:SELLER_APPLICATION.REVIEW')::uuid),
 (md5('role:ADMIN')::uuid,md5('permission:SELLER_APPLICATION.REVIEW')::uuid);
