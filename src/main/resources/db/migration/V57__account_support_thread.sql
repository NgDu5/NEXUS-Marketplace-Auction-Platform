ALTER TABLE conversations ADD COLUMN support_primary boolean NOT NULL DEFAULT false;
ALTER TABLE conversations ADD CONSTRAINT conversations_support_primary CHECK (kind = 'SUPPORT' OR NOT support_primary);

-- Keep past conversations and messages readable. Continue the latest open thread, or the most recent closed thread.
ALTER TABLE conversations DISABLE TRIGGER guard_conversations;
UPDATE conversations SET support_primary = true
WHERE id IN (
  SELECT DISTINCT ON (buyer_id) id FROM conversations WHERE kind = 'SUPPORT'
  ORDER BY buyer_id, (status = 'OPEN') DESC, last_message_at DESC, id
);
ALTER TABLE conversations ENABLE TRIGGER guard_conversations;
CREATE UNIQUE INDEX conversations_primary_support_per_account ON conversations (buyer_id) WHERE support_primary;

CREATE OR REPLACE FUNCTION guard_conversation() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'Conversations are kept'; END IF;
 IF (to_jsonb(NEW) - 'status' - 'assigned_to' - 'assigned_at' - 'closed_at' - 'closed_by' - 'last_message_at') IS DISTINCT FROM (to_jsonb(OLD) - 'status' - 'assigned_to' - 'assigned_at' - 'closed_at' - 'closed_by' - 'last_message_at') THEN RAISE EXCEPTION 'Only the state of a conversation changes'; END IF;
 IF OLD.status = 'CLOSED' THEN
  IF OLD.support_primary AND NEW.status = 'OPEN' AND NEW.assigned_to IS NULL AND NEW.assigned_at IS NULL
      AND NEW.closed_at IS NULL AND NEW.closed_by IS NULL THEN RETURN NEW; END IF;
  IF ROW(NEW.status, NEW.assigned_to, NEW.closed_at, NEW.closed_by) IS DISTINCT FROM ROW(OLD.status, OLD.assigned_to, OLD.closed_at, OLD.closed_by) THEN
   RAISE EXCEPTION 'Only the primary support conversation can reopen';
  END IF;
 END IF;
 RETURN NEW;
END $$;

ALTER TABLE conversation_messages
  ADD COLUMN start_hash text,
  ADD COLUMN context_subject text CHECK (length(context_subject) BETWEEN 3 AND 120),
  ADD COLUMN context_order_id uuid REFERENCES orders (id) ON DELETE RESTRICT,
  ADD COLUMN context_case_id uuid REFERENCES order_cases (id) ON DELETE RESTRICT,
  ADD CONSTRAINT conversation_message_case_requires_order CHECK (context_case_id IS NULL OR context_order_id IS NOT NULL);

INSERT INTO permissions (id,code,description)
VALUES (md5('permission:CHAT.SUPPORT')::uuid, 'CHAT.SUPPORT', 'Buyer and seller can contact Nexus support');
INSERT INTO role_permissions (role_id,permission_id)
SELECT r.id, p.id FROM roles r CROSS JOIN permissions p WHERE r.code IN ('BUYER','SELLER') AND p.code='CHAT.SUPPORT';
