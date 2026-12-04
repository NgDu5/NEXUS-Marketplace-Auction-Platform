CREATE TABLE auction_watch (
  buyer_id uuid NOT NULL REFERENCES users(id),
  auction_id uuid NOT NULL REFERENCES auctions(id),
  remind boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (buyer_id, auction_id)
);

CREATE INDEX auction_watch_buyer_created ON auction_watch (buyer_id, created_at DESC);
CREATE INDEX auction_watch_reminders ON auction_watch (auction_id, buyer_id) WHERE remind;
GRANT SELECT, INSERT, UPDATE, DELETE ON auction_watch TO nexus_app;
