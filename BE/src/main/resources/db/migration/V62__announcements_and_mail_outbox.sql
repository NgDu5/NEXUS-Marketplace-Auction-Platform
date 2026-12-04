-- Announcements and mail outbox (migration V62).
-- When an administrator moves a common auction day, everyone is told through three channels that do not depend on each other:
--   1. an in-app notification for every active user (rows of `notifications`),
--   2. an e-mail to every user with a real address, queued in `mail_outbox` and sent by a scheduled job over SMTP (a slow or failing mail server never slows the move down; a failed mail is retried a few times),
--   3. a line in `announcements`, shown as a running banner at the top of the site until it expires.
-- Additive, forward only.

CREATE TABLE announcements (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('AUCTION_EVENT_MOVED')),
  message text NOT NULL CHECK (char_length(btrim(message)) BETWEEN 5 AND 400),
  entity_id uuid,
  created_by uuid REFERENCES users (id) ON DELETE RESTRICT,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  expires_at timestamptz NOT NULL,
  CONSTRAINT announcements_window CHECK (expires_at > created_at)
);
CREATE INDEX announcements_live ON announcements (expires_at DESC);
GRANT SELECT, INSERT ON announcements TO nexus_app;

CREATE TABLE mail_outbox (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  announcement_id uuid NOT NULL REFERENCES announcements (id) ON DELETE RESTRICT,
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  to_email text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  state text DEFAULT 'PENDING' NOT NULL CHECK (state IN ('PENDING', 'SENT', 'FAILED')),
  attempts integer DEFAULT 0 NOT NULL CHECK (attempts >= 0),
  next_attempt_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  sent_at timestamptz,
  CONSTRAINT mail_outbox_once UNIQUE (announcement_id, user_id),
  CONSTRAINT mail_outbox_sent_at CHECK ((state = 'SENT') = (sent_at IS NOT NULL))
);
CREATE INDEX mail_outbox_due ON mail_outbox (next_attempt_at) WHERE state = 'PENDING';
GRANT SELECT, INSERT ON mail_outbox TO nexus_app;
GRANT UPDATE (state, attempts, next_attempt_at, sent_at) ON mail_outbox TO nexus_app;

-- a sent mail is final
CREATE FUNCTION guard_mail_outbox() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
  IF OLD.state <> 'PENDING' THEN RAISE EXCEPTION 'A mail that was sent or given up on does not change'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER guard_mail_outbox BEFORE UPDATE ON mail_outbox FOR EACH ROW EXECUTE FUNCTION guard_mail_outbox();
