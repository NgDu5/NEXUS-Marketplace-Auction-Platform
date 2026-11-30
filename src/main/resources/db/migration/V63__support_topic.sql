-- Support topic (migration V63).
-- A support conversation carries the topic its customer is writing about (delivery, refund, payment, auction, account, product, coupon or other), worked out by the platform's own rules from the customer's words
-- (SupportTopics): nothing the customer writes is sent to any outside service. Staff see the topic in the inbox and can filter by it. It is a label to find conversations by, never a decision.
-- Additive, forward only.

ALTER TABLE conversations ADD COLUMN topic text;
ALTER TABLE conversations ADD CONSTRAINT conversations_topic_values CHECK (topic IS NULL OR topic IN ('DELIVERY', 'REFUND', 'PAYMENT', 'AUCTION', 'ACCOUNT', 'PRODUCT', 'COUPON', 'OTHER'));
ALTER TABLE conversations ADD CONSTRAINT conversations_topic_support CHECK (topic IS NULL OR kind = 'SUPPORT');
CREATE INDEX conversations_queue_topic ON conversations (topic, last_message_at) WHERE kind = 'SUPPORT' AND topic IS NOT NULL;

-- The guard of conversations lets the state change; the topic is a label that may change too (still nothing else).
CREATE OR REPLACE FUNCTION guard_conversation() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
 IF TG_OP = 'DELETE' THEN RAISE EXCEPTION 'Conversations are kept'; END IF;
 IF (to_jsonb(NEW) - 'status' - 'assigned_to' - 'assigned_at' - 'closed_at' - 'closed_by' - 'last_message_at' - 'topic') IS DISTINCT FROM (to_jsonb(OLD) - 'status' - 'assigned_to' - 'assigned_at' - 'closed_at' - 'closed_by' - 'last_message_at' - 'topic') THEN RAISE EXCEPTION 'Only the state of a conversation changes'; END IF;
 IF OLD.status = 'CLOSED' THEN
  IF OLD.support_primary AND NEW.status = 'OPEN' AND NEW.assigned_to IS NULL AND NEW.assigned_at IS NULL
      AND NEW.closed_at IS NULL AND NEW.closed_by IS NULL THEN RETURN NEW; END IF;
  IF ROW(NEW.status, NEW.assigned_to, NEW.closed_at, NEW.closed_by) IS DISTINCT FROM ROW(OLD.status, OLD.assigned_to, OLD.closed_at, OLD.closed_by) THEN
   RAISE EXCEPTION 'Only the primary support conversation can reopen';
  END IF;
 END IF;
 RETURN NEW;
END $$;
