-- HCJJ0T-83: at most 3 published lots per approved Seller per shared event; Wednesday and Friday events count separately.
-- A slot is taken atomically when a lot is published (DRAFT -> SCHEDULED) and is never given back: cancelling or editing afterwards cannot free it, a draft never takes one.
-- auctions.published_at is set once, at that moment; lots from before the event model keep NULL and are outside the quota.

ALTER TABLE auctions ADD COLUMN published_at timestamptz;

CREATE TABLE seller_event_slots (
  event_id uuid NOT NULL,
  seller_id uuid NOT NULL,
  used integer NOT NULL,
  PRIMARY KEY (event_id, seller_id),
  CONSTRAINT seller_event_slots_range CHECK (used BETWEEN 0 AND 3),
  CONSTRAINT seller_event_slots_event_fk FOREIGN KEY (event_id) REFERENCES auction_events (id) ON DELETE RESTRICT,
  CONSTRAINT seller_event_slots_seller_fk FOREIGN KEY (seller_id) REFERENCES users (id) ON DELETE RESTRICT
);
CREATE FUNCTION guard_slot_release() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
  IF NEW.used < OLD.used THEN RAISE EXCEPTION 'Quota slots are never given back'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER slots_only_grow BEFORE UPDATE ON seller_event_slots FOR EACH ROW EXECUTE FUNCTION guard_slot_release();
CREATE TRIGGER retain_seller_event_slots BEFORE DELETE ON seller_event_slots FOR EACH ROW EXECUTE FUNCTION deny_history_change();

GRANT SELECT, INSERT, UPDATE ON seller_event_slots TO nexus_app;
