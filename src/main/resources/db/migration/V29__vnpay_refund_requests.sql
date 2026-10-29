-- Refunds of a VNPAY sandbox capture go through the official refund API (vnp_Command=refund). The request, including the OrderInfo that identifies it (it carries the unique request id), is written here
-- BEFORE it is sent (stage PREPARED, then SENT), so a timeout, a crash or a restart can never lead to a second request: whatever is not answered stays UNKNOWN. VNPAY's authentic answer is kept as
-- received. Only an answer with response code 00 AND transaction status 00 that echoes this request's type and OrderInfo and carries a refund transaction number of its own settles the refund.

CREATE TABLE vnpay_refund_requests (
  refund_id uuid NOT NULL PRIMARY KEY,
  request_id text NOT NULL,
  transaction_type text NOT NULL,
  txn_ref text NOT NULL,
  amount bigint NOT NULL,
  original_transaction_no text NOT NULL,
  original_transaction_date text NOT NULL,
  created_by text NOT NULL,
  create_date text NOT NULL,
  order_info text NOT NULL,
  stage text NOT NULL,
  sent_at timestamptz,
  answered_at timestamptz,
  response_id text,
  response_code text,
  response_message text,
  response_transaction_status text,
  response_transaction_type text,
  response_transaction_no text,
  response_order_info text,
  response_pay_date text,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT vnpay_refund_requests_request_uq UNIQUE (request_id),
  CONSTRAINT vnpay_refund_requests_type CHECK (transaction_type IN ('02', '03')),
  CONSTRAINT vnpay_refund_requests_amount CHECK (amount > 0),
  CONSTRAINT vnpay_refund_requests_stage CHECK (stage IN ('PREPARED', 'SENT', 'ANSWERED', 'UNREADABLE')),
  CONSTRAINT vnpay_refund_requests_sent CHECK (stage = 'PREPARED' OR sent_at IS NOT NULL),
  CONSTRAINT vnpay_refund_requests_answered CHECK ((stage = 'ANSWERED') = (answered_at IS NOT NULL AND response_code IS NOT NULL)),
  CONSTRAINT vnpay_refund_requests_refund_fk FOREIGN KEY (refund_id) REFERENCES refunds (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);
CREATE TRIGGER retain_vnpay_refund_requests BEFORE DELETE ON vnpay_refund_requests FOR EACH ROW EXECUTE FUNCTION deny_history_change();

-- What was sent never changes; a request only moves forward (PREPARED -> SENT -> ANSWERED/UNREADABLE) and an answer, once recorded, is not overwritten.
CREATE FUNCTION guard_vnpay_refund_request() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
  IF ROW(NEW.refund_id, NEW.request_id, NEW.transaction_type, NEW.txn_ref, NEW.amount, NEW.original_transaction_no, NEW.original_transaction_date, NEW.created_by, NEW.create_date, NEW.order_info, NEW.created_at)
     IS DISTINCT FROM ROW(OLD.refund_id, OLD.request_id, OLD.transaction_type, OLD.txn_ref, OLD.amount, OLD.original_transaction_no, OLD.original_transaction_date, OLD.created_by, OLD.create_date, OLD.order_info, OLD.created_at)
    THEN RAISE EXCEPTION 'A VNPAY refund request is never rewritten'; END IF;
  IF NEW.stage <> OLD.stage AND NOT ((OLD.stage = 'PREPARED' AND NEW.stage = 'SENT') OR (OLD.stage = 'SENT' AND NEW.stage IN ('ANSWERED', 'UNREADABLE')) OR (OLD.stage = 'UNREADABLE' AND NEW.stage = 'ANSWERED'))
    THEN RAISE EXCEPTION 'Invalid VNPAY refund request transition'; END IF;
  IF OLD.stage = 'ANSWERED' AND ROW(NEW.response_id, NEW.response_code, NEW.response_message, NEW.response_transaction_status, NEW.response_transaction_type, NEW.response_transaction_no, NEW.response_order_info, NEW.response_pay_date, NEW.answered_at)
     IS DISTINCT FROM ROW(OLD.response_id, OLD.response_code, OLD.response_message, OLD.response_transaction_status, OLD.response_transaction_type, OLD.response_transaction_no, OLD.response_order_info, OLD.response_pay_date, OLD.answered_at)
    THEN RAISE EXCEPTION 'A recorded VNPAY answer is never overwritten'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER vnpay_refund_request_guard BEFORE UPDATE ON vnpay_refund_requests FOR EACH ROW EXECUTE FUNCTION guard_vnpay_refund_request();

GRANT SELECT, INSERT, UPDATE ON vnpay_refund_requests TO nexus_app;
