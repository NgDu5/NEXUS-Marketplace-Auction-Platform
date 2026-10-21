CREATE TABLE identity.seller_applications (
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
ALTER TABLE identity.seller_applications ADD CONSTRAINT seller_applications_fk1 FOREIGN KEY (user_id) REFERENCES identity.users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE identity.seller_applications ADD CONSTRAINT seller_applications_fk2 FOREIGN KEY (decided_by) REFERENCES identity.users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE UNIQUE INDEX seller_applications_one_pending ON identity.seller_applications(user_id) WHERE status = 'SUBMITTED';
CREATE UNIQUE INDEX seller_applications_one_approved ON identity.seller_applications(user_id) WHERE status = 'APPROVED';
CREATE INDEX seller_applications_queue ON identity.seller_applications(status, submitted_at);
CREATE FUNCTION identity.deny_seller_application_delete() RETURNS trigger LANGUAGE plpgsql SET search_path=identity,pg_catalog AS $$
BEGIN RAISE EXCEPTION 'Seller application history cannot be deleted'; END $$;
CREATE TRIGGER retain_seller_applications BEFORE DELETE ON identity.seller_applications FOR EACH ROW EXECUTE FUNCTION identity.deny_seller_application_delete();

-- Only the decision may be written, and only once.
CREATE FUNCTION identity.guard_seller_application() RETURNS trigger LANGUAGE plpgsql SET search_path=identity,pg_catalog AS $$
BEGIN
 IF OLD.status <> 'SUBMITTED' THEN RAISE EXCEPTION 'A decided seller application is immutable'; END IF;
 IF ROW(NEW.id,NEW.user_id,NEW.applicant_type,NEW.shop_name,NEW.legal_name,NEW.tax_code,NEW.identity_number,NEW.contact_name,NEW.contact_phone,NEW.pickup_address,NEW.payout_bank,NEW.payout_account_name,NEW.payout_account_number,NEW.note,NEW.request_hash,NEW.submitted_at)
    IS DISTINCT FROM ROW(OLD.id,OLD.user_id,OLD.applicant_type,OLD.shop_name,OLD.legal_name,OLD.tax_code,OLD.identity_number,OLD.contact_name,OLD.contact_phone,OLD.pickup_address,OLD.payout_bank,OLD.payout_account_name,OLD.payout_account_number,OLD.note,OLD.request_hash,OLD.submitted_at)
   THEN RAISE EXCEPTION 'Seller application content is immutable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER state_seller_applications BEFORE UPDATE ON identity.seller_applications FOR EACH ROW EXECUTE FUNCTION identity.guard_seller_application();
