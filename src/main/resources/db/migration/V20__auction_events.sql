-- HCJJ0T-82: shared auction events. Two events a week (Wednesday and Friday, Asia/Ho_Chi_Minh, base duration 24 h) plus explicit DEMO events (5 or 10 minutes) for demos and tests.
-- A lot (auction) belongs to one event and keeps its OWN ends_at: the event's base end never closes a lot that anti-sniping extended. V1..V19 are untouched; old auctions keep event_id NULL.

CREATE TABLE auction_events (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  slot_key text NOT NULL,
  kind text NOT NULL,
  starts_at timestamptz NOT NULL,
  base_ends_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT auction_events_slot_uq UNIQUE (slot_key),
  CONSTRAINT auction_events_kind_values CHECK (kind IN ('WEDNESDAY', 'FRIDAY', 'DEMO')),
  CONSTRAINT auction_events_window CHECK (base_ends_at > starts_at),
  CONSTRAINT auction_events_slot_shape CHECK (slot_key ~ '^(WED|FRI|DEMO)-[0-9A-Za-z:_-]+$')
);
CREATE INDEX auction_events_start ON auction_events (starts_at);
CREATE TRIGGER immutable_auction_events BEFORE UPDATE OR DELETE ON auction_events FOR EACH ROW EXECUTE FUNCTION deny_history_change();

ALTER TABLE auctions ADD COLUMN event_id uuid;
ALTER TABLE auctions ADD CONSTRAINT auctions_event_fk FOREIGN KEY (event_id) REFERENCES auction_events (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX auctions_event ON auctions (event_id);

GRANT SELECT, INSERT ON auction_events TO nexus_app;
