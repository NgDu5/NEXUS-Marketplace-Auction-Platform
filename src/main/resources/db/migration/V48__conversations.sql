-- Chat between people (migration V48). Two kinds of conversation:
--   SUPPORT: a buyer writes to customer support (optionally about an order or a case); a staff member takes it, answers and closes it.
--   ORDER:   the buyer and the seller of an order talk about that order (either may start it). Phone numbers, e-mail addresses and links are hidden in these messages,
--            so that a sale is not taken outside the platform.
-- Messages are never edited or deleted. Additive, forward only.

CREATE TABLE conversations (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('SUPPORT', 'ORDER')),
  buyer_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  seller_id uuid REFERENCES users (id) ON DELETE RESTRICT,
  order_id uuid REFERENCES orders (id) ON DELETE RESTRICT,
  case_id uuid REFERENCES order_cases (id) ON DELETE RESTRICT,
  subject text NOT NULL CHECK (length(btrim(subject)) BETWEEN 3 AND 120),
  status text DEFAULT 'OPEN' NOT NULL CHECK (status IN ('OPEN', 'CLOSED')),
  assigned_to uuid REFERENCES users (id) ON DELETE RESTRICT,
  assigned_at timestamptz,
  closed_at timestamptz,
  closed_by uuid REFERENCES users (id) ON DELETE RESTRICT,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  last_message_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT conversations_order_shape CHECK ((kind = 'ORDER') = (seller_id IS NOT NULL AND order_id IS NOT NULL)),
  CONSTRAINT conversations_closed_shape CHECK ((status = 'CLOSED') = (closed_at IS NOT NULL AND closed_by IS NOT NULL)),
  CONSTRAINT conversations_assigned_shape CHECK ((assigned_to IS NULL) = (assigned_at IS NULL) AND (kind = 'SUPPORT' OR assigned_to IS NULL))
);
CREATE UNIQUE INDEX conversations_one_open_per_order ON conversations (order_id) WHERE kind = 'ORDER' AND status = 'OPEN';
CREATE INDEX conversations_buyer ON conversations (buyer_id, last_message_at DESC);
CREATE INDEX conversations_seller ON conversations (seller_id, last_message_at DESC) WHERE seller_id IS NOT NULL;
CREATE INDEX conversations_queue ON conversations (status, last_message_at) WHERE kind = 'SUPPORT';

CREATE FUNCTION guard_conversation() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'Conversations are kept'; END IF;
 IF (to_jsonb(NEW) - 'status' - 'assigned_to' - 'assigned_at' - 'closed_at' - 'closed_by' - 'last_message_at') IS DISTINCT FROM (to_jsonb(OLD) - 'status' - 'assigned_to' - 'assigned_at' - 'closed_at' - 'closed_by' - 'last_message_at') THEN RAISE EXCEPTION 'Only the state of a conversation changes'; END IF;
 IF OLD.status = 'CLOSED' AND NEW.status IS DISTINCT FROM OLD.status THEN RAISE EXCEPTION 'A closed conversation stays closed'; END IF;
 IF OLD.status = 'CLOSED' AND ROW(NEW.assigned_to, NEW.closed_at, NEW.closed_by) IS DISTINCT FROM ROW(OLD.assigned_to, OLD.closed_at, OLD.closed_by) THEN RAISE EXCEPTION 'A closed conversation stays as it was closed'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER guard_conversations BEFORE UPDATE OR DELETE ON conversations FOR EACH ROW EXECUTE FUNCTION guard_conversation();

CREATE TABLE conversation_messages (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  conversation_id uuid NOT NULL REFERENCES conversations (id) ON DELETE RESTRICT,
  sender_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  body text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 1000),
  masked boolean DEFAULT false NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL
);
CREATE INDEX conversation_messages_by_conversation ON conversation_messages (conversation_id, created_at, id);
CREATE INDEX conversation_messages_by_sender ON conversation_messages (sender_id, created_at DESC);
CREATE TRIGGER immutable_conversation_messages BEFORE UPDATE OR DELETE ON conversation_messages FOR EACH ROW EXECUTE FUNCTION deny_history_change();

CREATE TABLE conversation_reads (
  conversation_id uuid NOT NULL REFERENCES conversations (id) ON DELETE RESTRICT,
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  last_read_at timestamptz NOT NULL,
  PRIMARY KEY (conversation_id, user_id)
);

GRANT SELECT, INSERT, UPDATE ON conversations TO nexus_app;
GRANT SELECT, INSERT ON conversation_messages TO nexus_app;
GRANT SELECT, INSERT, UPDATE ON conversation_reads TO nexus_app;
