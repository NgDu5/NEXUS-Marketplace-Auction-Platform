-- HCJJ0T-89: Buyer reputation ledger (CR 23/10/2026, replaces the old 60-point SRS rule). A Buyer starts at 100 points (no row needed); every WON auction order whose payment deadline passed with
-- no valid payment costs 10 points, clamped to 0..100. One penalty per order (unique), one reversal per penalty (unique); entries are immutable and carry the cause, the original order, the
-- actor of a reversal and a timestamp. buyer_reputation.score is a projection that must equal the last ledger entry, checked at commit. No star-rating formula, no score-threshold ban.

CREATE TABLE buyer_reputation (
  user_id uuid NOT NULL PRIMARY KEY,
  score integer DEFAULT 100 NOT NULL,
  version integer DEFAULT 1 NOT NULL,
  updated_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT buyer_reputation_range CHECK (score BETWEEN 0 AND 100),
  CONSTRAINT buyer_reputation_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE reputation_ledger (
  seq bigint GENERATED ALWAYS AS IDENTITY NOT NULL UNIQUE,
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid NOT NULL,
  entry_type text NOT NULL,
  order_id uuid NOT NULL,
  reverses_entry_id uuid,
  points integer NOT NULL,
  score_before integer NOT NULL,
  score_after integer NOT NULL,
  reason text NOT NULL,
  actor_id uuid,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT reputation_ledger_type CHECK (entry_type IN ('NO_PAYMENT_PENALTY', 'PENALTY_REVERSAL')),
  CONSTRAINT reputation_ledger_range CHECK (score_before BETWEEN 0 AND 100 AND score_after BETWEEN 0 AND 100 AND score_after = score_before + points),
  CONSTRAINT reputation_ledger_shape CHECK (
    (entry_type = 'NO_PAYMENT_PENALTY' AND points <= 0 AND reverses_entry_id IS NULL AND actor_id IS NULL)
    OR (entry_type = 'PENALTY_REVERSAL' AND points >= 0 AND reverses_entry_id IS NOT NULL AND actor_id IS NOT NULL)),
  CONSTRAINT reputation_ledger_reason CHECK (length(btrim(reason)) >= 5),
  CONSTRAINT reputation_ledger_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT reputation_ledger_order_fk FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT reputation_ledger_reverses_fk FOREIGN KEY (reverses_entry_id) REFERENCES reputation_ledger (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT reputation_ledger_actor_fk FOREIGN KEY (actor_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);
CREATE UNIQUE INDEX reputation_one_penalty_per_order ON reputation_ledger (order_id) WHERE entry_type = 'NO_PAYMENT_PENALTY';
CREATE UNIQUE INDEX reputation_one_reversal_per_penalty ON reputation_ledger (reverses_entry_id) WHERE entry_type = 'PENALTY_REVERSAL';
CREATE INDEX reputation_ledger_user ON reputation_ledger (user_id, seq);
CREATE TRIGGER immutable_reputation_ledger BEFORE UPDATE OR DELETE ON reputation_ledger FOR EACH ROW EXECUTE FUNCTION deny_history_change();

-- A penalty is only valid for the Buyer's own cancelled auction order that was lost to a verified non-payment: no payment that is still in flight and no valid (on-time) capture.
-- A reversal must name a penalty of the same Buyer and order.
CREATE FUNCTION guard_reputation_entry() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE penalty reputation_ledger;
BEGIN
  IF NEW.entry_type = 'NO_PAYMENT_PENALTY' THEN
    IF NOT EXISTS (SELECT 1 FROM orders o WHERE o.id = NEW.order_id AND o.buyer_id = NEW.user_id AND o.auction_id IS NOT NULL AND o.status = 'CANCELLED') THEN
      RAISE EXCEPTION 'A penalty needs the Buyer''s own cancelled auction order';
    END IF;
    IF EXISTS (SELECT 1 FROM payments p WHERE p.order_id = NEW.order_id AND (p.status IN ('INITIATED','PENDING','UNKNOWN') OR (p.status = 'SUCCEEDED' AND coalesce(p.paid_on_time, true)))) THEN
      RAISE EXCEPTION 'No penalty while a payment is unresolved or was validly captured';
    END IF;
  ELSE
    SELECT * INTO penalty FROM reputation_ledger WHERE id = NEW.reverses_entry_id;
    IF NOT FOUND OR penalty.entry_type <> 'NO_PAYMENT_PENALTY' OR penalty.user_id <> NEW.user_id OR penalty.order_id <> NEW.order_id OR NEW.points <> -penalty.points THEN
      RAISE EXCEPTION 'A reversal undoes exactly one penalty of the same Buyer and order';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER reputation_entry_guard BEFORE INSERT ON reputation_ledger FOR EACH ROW EXECUTE FUNCTION guard_reputation_entry();

-- score = last ledger entry (100 without entries) and the entries chain without gaps.
CREATE FUNCTION assert_reputation(p_user uuid) RETURNS void LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE shown integer; last_after integer;
BEGIN
  SELECT score INTO shown FROM buyer_reputation WHERE user_id = p_user;
  SELECT score_after INTO last_after FROM reputation_ledger WHERE user_id = p_user ORDER BY seq DESC LIMIT 1;
  IF coalesce(shown, 100) IS DISTINCT FROM coalesce(last_after, 100) THEN RAISE EXCEPTION 'Reputation score differs from its ledger'; END IF;
  IF EXISTS (SELECT 1 FROM (SELECT score_before, lag(score_after, 1, 100) OVER (ORDER BY seq) previous FROM reputation_ledger WHERE user_id = p_user) c WHERE c.score_before <> c.previous) THEN
    RAISE EXCEPTION 'Reputation ledger is not a chain';
  END IF;
END $$;
CREATE FUNCTION guard_reputation_consistency() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN PERFORM assert_reputation(NEW.user_id); RETURN NULL; END $$;
CREATE CONSTRAINT TRIGGER consistency_buyer_reputation AFTER INSERT OR UPDATE ON buyer_reputation DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_reputation_consistency();
CREATE CONSTRAINT TRIGGER consistency_reputation_ledger AFTER INSERT ON reputation_ledger DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_reputation_consistency();

-- Permissions (data-driven RBAC): a Buyer reads their own reputation, staff read anyone's, an Admin reverses a penalty.
INSERT INTO permissions(id, code, description) VALUES
 (md5('permission:REPUTATION.VIEW')::uuid,       'REPUTATION.VIEW',       'Buyer reads their own reputation score, violations and bid suspension'),
 (md5('permission:REPUTATION.STAFF_VIEW')::uuid, 'REPUTATION.STAFF_VIEW', 'Staff read a Buyer reputation ledger'),
 (md5('permission:REPUTATION.REVERSE')::uuid,    'REPUTATION.REVERSE',    'Admin reverses one no-payment penalty with a reason');
INSERT INTO role_permissions(role_id, permission_id) VALUES
 (md5('role:BUYER')::uuid,   md5('permission:REPUTATION.VIEW')::uuid),
 (md5('role:SUPPORT')::uuid, md5('permission:REPUTATION.STAFF_VIEW')::uuid),
 (md5('role:ADMIN')::uuid,   md5('permission:REPUTATION.STAFF_VIEW')::uuid),
 (md5('role:ADMIN')::uuid,   md5('permission:REPUTATION.REVERSE')::uuid);

GRANT SELECT, INSERT, UPDATE ON buyer_reputation TO nexus_app;
GRANT SELECT, INSERT ON reputation_ledger TO nexus_app;
GRANT EXECUTE ON FUNCTION assert_reputation(uuid) TO nexus_app;
