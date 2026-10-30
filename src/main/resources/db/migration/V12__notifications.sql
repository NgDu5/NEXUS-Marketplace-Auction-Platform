-- Business audit 2026-10-15, slice 3a (NX-16): durable in-app notifications.
-- Written in the SAME transaction as the business fact they announce (so none is lost and none is sent for a rolled-back change), and unique per
-- (user, event_key) so a retried job or replayed request never duplicates one. Users can only read/mark their own (enforced by the API).

CREATE TABLE notifications (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid NOT NULL,
  kind text NOT NULL,
  entity_type text,
  entity_id uuid,
  title text NOT NULL,
  body text NOT NULL,
  event_key text NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  read_at timestamptz,
  CONSTRAINT notifications_uq1 UNIQUE (user_id, event_key),
  CHECK (length(btrim(title)) > 0 AND length(btrim(body)) > 0),
  CHECK (read_at IS NULL OR read_at >= created_at)
);
ALTER TABLE notifications ADD CONSTRAINT notifications_fk1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX notifications_inbox ON notifications(user_id, created_at DESC);
CREATE INDEX notifications_unread ON notifications(user_id) WHERE read_at IS NULL;
CREATE TRIGGER retain_notifications BEFORE DELETE ON notifications FOR EACH ROW EXECUTE FUNCTION deny_history_change();

-- Only read_at may change.
CREATE FUNCTION guard_notification() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.user_id,NEW.kind,NEW.entity_type,NEW.entity_id,NEW.title,NEW.body,NEW.event_key,NEW.created_at)
    IS DISTINCT FROM ROW(OLD.id,OLD.user_id,OLD.kind,OLD.entity_type,OLD.entity_id,OLD.title,OLD.body,OLD.event_key,OLD.created_at)
 THEN RAISE EXCEPTION 'notifications content immutable'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER state_notifications BEFORE UPDATE ON notifications FOR EACH ROW EXECUTE FUNCTION guard_notification();

GRANT SELECT, INSERT, UPDATE ON notifications TO nexus_app;
