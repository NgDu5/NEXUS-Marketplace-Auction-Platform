-- Marketplace rules, part 4 (money controls): staff holds on a seller's payout, review of high-value orders, evidence photos for an order. Additive: V1..V34 untouched.
-- A hold keeps the seller's money for ONE order out of the available balance until staff release it. Kinds: VIOLATION (staff found a problem), HIGH_VALUE_REVIEW and DAILY_LIMIT_REVIEW
-- (opened by the system when the order is completed: staff check the evidence, then release). The existing blocks (open case, refund, payment review) stay as they are.

CREATE TABLE payable_holds (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  order_id uuid NOT NULL,
  kind text NOT NULL,
  reason text NOT NULL,
  placed_by uuid,
  placed_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  released_at timestamptz,
  released_by uuid,
  release_note text,
  CONSTRAINT payable_holds_kind CHECK (kind IN ('VIOLATION', 'HIGH_VALUE_REVIEW', 'DAILY_LIMIT_REVIEW')),
  CONSTRAINT payable_holds_reason CHECK (char_length(reason) BETWEEN 5 AND 500),
  CONSTRAINT payable_holds_release CHECK ((released_at IS NULL AND released_by IS NULL AND release_note IS NULL) OR (released_at IS NOT NULL AND released_by IS NOT NULL AND char_length(coalesce(release_note, '')) <= 500)),
  CONSTRAINT payable_holds_order_fk FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT payable_holds_placed_fk FOREIGN KEY (placed_by) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT payable_holds_released_fk FOREIGN KEY (released_by) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);
CREATE UNIQUE INDEX payable_holds_one_open_per_kind ON payable_holds (order_id, kind) WHERE released_at IS NULL;
CREATE INDEX payable_holds_order ON payable_holds (order_id, placed_at);
CREATE INDEX payable_holds_open ON payable_holds (placed_at) WHERE released_at IS NULL;
CREATE TRIGGER retain_payable_holds BEFORE DELETE ON payable_holds FOR EACH ROW EXECUTE FUNCTION deny_history_change();

-- Only the release columns may change, and only once.
CREATE FUNCTION guard_payable_hold() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
  IF ROW(NEW.id, NEW.order_id, NEW.kind, NEW.reason, NEW.placed_by, NEW.placed_at) IS DISTINCT FROM ROW(OLD.id, OLD.order_id, OLD.kind, OLD.reason, OLD.placed_by, OLD.placed_at)
    THEN RAISE EXCEPTION 'A hold is never rewritten, only released'; END IF;
  IF OLD.released_at IS NOT NULL THEN RAISE EXCEPTION 'A released hold is final'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER payable_hold_only_releases BEFORE UPDATE ON payable_holds FOR EACH ROW EXECUTE FUNCTION guard_payable_hold();

CREATE TABLE order_evidence (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  order_id uuid NOT NULL,
  kind text NOT NULL,
  uploader_id uuid NOT NULL,
  media_ref text NOT NULL,
  note text,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT order_evidence_kind CHECK (kind IN ('PACKING', 'UNBOXING')),
  CONSTRAINT order_evidence_ref CHECK (media_ref ~ '^(/api/v1/media/|/assets/|https://)'),
  CONSTRAINT order_evidence_note CHECK (note IS NULL OR char_length(note) <= 300),
  CONSTRAINT order_evidence_order_fk FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT order_evidence_uploader_fk FOREIGN KEY (uploader_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX order_evidence_order ON order_evidence (order_id, kind, created_at);
CREATE TRIGGER immutable_order_evidence BEFORE UPDATE OR DELETE ON order_evidence FOR EACH ROW EXECUTE FUNCTION deny_history_change();

GRANT SELECT, INSERT, UPDATE ON payable_holds TO nexus_app;
GRANT SELECT, INSERT ON order_evidence TO nexus_app;

INSERT INTO permissions(id,code,description) VALUES
 (md5('permission:PAYABLE.HOLD')::uuid,'PAYABLE.HOLD','Staff hold or release the payout of one order and review high-value orders'),
 (md5('permission:ORDER.EVIDENCE')::uuid,'ORDER.EVIDENCE','Seller adds packing photos, buyer adds unboxing photos to an own order')
ON CONFLICT DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id) VALUES
 (md5('role:SUPPORT')::uuid,md5('permission:PAYABLE.HOLD')::uuid),
 (md5('role:ADMIN')::uuid,md5('permission:PAYABLE.HOLD')::uuid),
 (md5('role:SELLER')::uuid,md5('permission:ORDER.EVIDENCE')::uuid),
 (md5('role:BUYER')::uuid,md5('permission:ORDER.EVIDENCE')::uuid)
ON CONFLICT DO NOTHING;
