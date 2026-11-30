-- AI assistant (migration V64).
-- The assistant answers questions and may PROPOSE a few actions on the user's behalf. A proposal changes nothing: it is a row here that only the user can confirm, once, within a few minutes,
-- and confirming runs the same checked use case the app's own button runs, as that user. Questions are logged without their text (who, when, which tools, how it ended).
-- Additive, forward only.

CREATE TABLE assistant_actions (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  kind text NOT NULL CHECK (kind IN ('CANCEL_REQUEST', 'COMPLAINT', 'STAFF_MESSAGE', 'ADD_TO_CART', 'FOLLOW_AUCTION')),
  params jsonb NOT NULL,
  summary text NOT NULL CHECK (char_length(btrim(summary)) BETWEEN 3 AND 300),
  state text DEFAULT 'PROPOSED' NOT NULL CHECK (state IN ('PROPOSED', 'EXECUTED', 'DISMISSED', 'EXPIRED', 'FAILED')),
  result text,
  result_link text,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  expires_at timestamptz NOT NULL,
  decided_at timestamptz,
  CONSTRAINT assistant_actions_window CHECK (expires_at > created_at),
  CONSTRAINT assistant_actions_decided CHECK ((state = 'PROPOSED') = (decided_at IS NULL))
);
CREATE INDEX assistant_actions_by_user ON assistant_actions (user_id, created_at DESC);
GRANT SELECT, INSERT ON assistant_actions TO nexus_app;
GRANT UPDATE (state, result, result_link, decided_at) ON assistant_actions TO nexus_app;

-- A proposal is decided once; what was proposed never changes afterwards.
CREATE FUNCTION guard_assistant_action() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
  IF OLD.state <> 'PROPOSED' THEN RAISE EXCEPTION 'An assistant proposal that was decided does not change'; END IF;
  IF ROW(NEW.id, NEW.user_id, NEW.kind, NEW.params, NEW.summary, NEW.created_at, NEW.expires_at) IS DISTINCT FROM ROW(OLD.id, OLD.user_id, OLD.kind, OLD.params, OLD.summary, OLD.created_at, OLD.expires_at)
    THEN RAISE EXCEPTION 'What the assistant proposed does not change'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER guard_assistant_action BEFORE UPDATE ON assistant_actions FOR EACH ROW EXECUTE FUNCTION guard_assistant_action();

CREATE TABLE assistant_turns (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  outcome text NOT NULL CHECK (outcome IN ('ANSWERED', 'UNAVAILABLE', 'LIMIT', 'FAILED')),
  rounds integer DEFAULT 0 NOT NULL CHECK (rounds BETWEEN 0 AND 10),
  tools text[] DEFAULT '{}' NOT NULL,
  proposed integer DEFAULT 0 NOT NULL CHECK (proposed >= 0),
  millis integer DEFAULT 0 NOT NULL CHECK (millis >= 0)
);
CREATE INDEX assistant_turns_by_user ON assistant_turns (user_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON assistant_turns TO nexus_app;
