-- HCJJ0T-91: the Seller's own money account, apart from the Buyer wallet (a Seller cannot buy, bid or top up). Whole VND in bigint.
-- States: pending (paid, order not finished) and held (an open case / refund / payment review blocks it) are derived from the orders; available / withdrawing / withdrawn are real balances kept in
-- seller_funds and explained by an append-only ledger. Money becomes AVAILABLE only when the order COMPLETED, its payment was verified, and nothing is unresolved (case, refund, review).
-- seller_payables stays the per-order snapshot (gross / fee / net; refund added here) and is credited at most once: released_at is set together with its single ORDER_RELEASE ledger entry.
-- The Admin per-order payout of V14 is retired (the Seller withdraws by themselves, HCJJ0T-92); old PAID_OUT rows are left as history and are never credited again.

ALTER TABLE seller_payables ADD COLUMN refund_amount bigint DEFAULT 0 NOT NULL;
ALTER TABLE seller_payables ADD COLUMN released_amount bigint;
ALTER TABLE seller_payables ADD COLUMN released_at timestamptz;
ALTER TABLE seller_payables ADD CONSTRAINT seller_payables_refund_check CHECK (refund_amount >= 0 AND refund_amount <= goods_amount);
ALTER TABLE seller_payables ADD CONSTRAINT seller_payables_release_check CHECK ((released_at IS NULL) = (released_amount IS NULL) AND (released_amount IS NULL OR released_amount = greatest(net_amount - refund_amount, 0)));

CREATE TABLE seller_funds (
  seller_id uuid NOT NULL PRIMARY KEY,
  available bigint DEFAULT 0 NOT NULL,
  withdrawing bigint DEFAULT 0 NOT NULL,
  withdrawn bigint DEFAULT 0 NOT NULL,
  version integer DEFAULT 1 NOT NULL,
  updated_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT seller_funds_nonnegative CHECK (available >= 0 AND withdrawing >= 0 AND withdrawn >= 0),
  CONSTRAINT seller_funds_seller_fk FOREIGN KEY (seller_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE seller_fund_ledger (
  seq bigint GENERATED ALWAYS AS IDENTITY NOT NULL UNIQUE,
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  seller_id uuid NOT NULL,
  entry_type text NOT NULL,
  amount bigint NOT NULL,
  order_id uuid,
  withdrawal_id uuid,
  reference text NOT NULL,
  available_after bigint NOT NULL,
  withdrawing_after bigint NOT NULL,
  withdrawn_after bigint NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT seller_fund_ledger_ref_uq UNIQUE (reference),
  CONSTRAINT seller_fund_ledger_amount CHECK (amount > 0),
  CONSTRAINT seller_fund_ledger_type CHECK (entry_type IN ('ORDER_RELEASE', 'WITHDRAW_HOLD', 'WITHDRAW_SETTLE', 'WITHDRAW_RELEASE')),
  CONSTRAINT seller_fund_ledger_balances CHECK (available_after >= 0 AND withdrawing_after >= 0 AND withdrawn_after >= 0),
  CONSTRAINT seller_fund_ledger_subject CHECK ((entry_type = 'ORDER_RELEASE' AND order_id IS NOT NULL AND withdrawal_id IS NULL) OR (entry_type <> 'ORDER_RELEASE' AND withdrawal_id IS NOT NULL)),
  CONSTRAINT seller_fund_ledger_seller_fk FOREIGN KEY (seller_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT seller_fund_ledger_order_fk FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
);
-- An order is credited once, whatever happens (replayed event, restart, second worker).
CREATE UNIQUE INDEX seller_fund_ledger_one_release_per_order ON seller_fund_ledger (order_id) WHERE entry_type = 'ORDER_RELEASE';
CREATE INDEX seller_fund_ledger_seller ON seller_fund_ledger (seller_id, seq);
CREATE TRIGGER immutable_seller_fund_ledger BEFORE UPDATE OR DELETE ON seller_fund_ledger FOR EACH ROW EXECUTE FUNCTION deny_history_change();

-- The projection must equal the last ledger entry (all zero without entries) and every entry must follow the previous one with exactly its own effect.
CREATE FUNCTION assert_seller_funds(p_seller uuid) RETURNS void LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
DECLARE f seller_funds; l seller_fund_ledger;
BEGIN
  SELECT * INTO f FROM seller_funds WHERE seller_id = p_seller;
  SELECT * INTO l FROM seller_fund_ledger WHERE seller_id = p_seller ORDER BY seq DESC LIMIT 1;
  IF NOT FOUND THEN
    IF f.seller_id IS NOT NULL AND (f.available <> 0 OR f.withdrawing <> 0 OR f.withdrawn <> 0) THEN RAISE EXCEPTION 'Seller funds differ from an empty ledger'; END IF;
    RETURN;
  END IF;
  IF f.seller_id IS NULL OR ROW(f.available, f.withdrawing, f.withdrawn) IS DISTINCT FROM ROW(l.available_after, l.withdrawing_after, l.withdrawn_after) THEN RAISE EXCEPTION 'Seller funds differ from their ledger'; END IF;
  IF EXISTS (
    SELECT 1 FROM (SELECT entry_type, amount, available_after a, withdrawing_after w, withdrawn_after d,
                          lag(available_after, 1, 0::bigint) OVER (ORDER BY seq) pa, lag(withdrawing_after, 1, 0::bigint) OVER (ORDER BY seq) pw, lag(withdrawn_after, 1, 0::bigint) OVER (ORDER BY seq) pd
                   FROM seller_fund_ledger WHERE seller_id = p_seller) c
    WHERE NOT ((c.entry_type = 'ORDER_RELEASE'    AND c.a = c.pa + c.amount AND c.w = c.pw AND c.d = c.pd)
            OR (c.entry_type = 'WITHDRAW_HOLD'    AND c.a = c.pa - c.amount AND c.w = c.pw + c.amount AND c.d = c.pd)
            OR (c.entry_type = 'WITHDRAW_SETTLE'  AND c.a = c.pa AND c.w = c.pw - c.amount AND c.d = c.pd + c.amount)
            OR (c.entry_type = 'WITHDRAW_RELEASE' AND c.a = c.pa + c.amount AND c.w = c.pw - c.amount AND c.d = c.pd))) THEN
    RAISE EXCEPTION 'Seller fund ledger entries do not follow each other';
  END IF;
END $$;
CREATE FUNCTION guard_seller_funds_consistency() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN PERFORM assert_seller_funds(NEW.seller_id); RETURN NULL; END $$;
CREATE CONSTRAINT TRIGGER consistency_seller_funds AFTER INSERT OR UPDATE ON seller_funds DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_seller_funds_consistency();
CREATE CONSTRAINT TRIGGER consistency_seller_fund_ledger AFTER INSERT ON seller_fund_ledger DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION guard_seller_funds_consistency();

-- A release must name a COMPLETED order of this Seller whose payable matches the amount (no credit without a finished, verified-paid order).
CREATE FUNCTION guard_seller_release() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_catalog AS $$
BEGIN
  IF NEW.entry_type = 'ORDER_RELEASE' AND NOT EXISTS (
      SELECT 1 FROM seller_payables p JOIN orders o ON o.id = p.order_id
      WHERE p.order_id = NEW.order_id AND p.seller_id = NEW.seller_id AND o.status = 'COMPLETED' AND p.released_amount = NEW.amount
        AND EXISTS (SELECT 1 FROM payments y WHERE y.order_id = o.id AND y.status = 'SUCCEEDED')) THEN
    RAISE EXCEPTION 'A release needs a completed, verified-paid order of this seller with a matching payable';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER seller_release_guard BEFORE INSERT ON seller_fund_ledger FOR EACH ROW EXECUTE FUNCTION guard_seller_release();

GRANT SELECT, INSERT, UPDATE ON seller_funds TO nexus_app;
GRANT SELECT, INSERT ON seller_fund_ledger TO nexus_app;
GRANT EXECUTE ON FUNCTION assert_seller_funds(uuid) TO nexus_app;

-- A payable is credited once: after release its snapshot (refund, released amount, time) is frozen; the V14 rules (amounts immutable, PAID_OUT final) stay.
CREATE OR REPLACE FUNCTION guard_payable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF ROW(NEW.id,NEW.order_id,NEW.seller_id,NEW.goods_amount,NEW.shipping_fee,NEW.fee_bps,NEW.platform_fee,NEW.net_amount,NEW.eligible_at) IS DISTINCT FROM ROW(OLD.id,OLD.order_id,OLD.seller_id,OLD.goods_amount,OLD.shipping_fee,OLD.fee_bps,OLD.platform_fee,OLD.net_amount,OLD.eligible_at)
   THEN RAISE EXCEPTION 'payable amounts immutable'; END IF;
 IF OLD.status='PAID_OUT' THEN RAISE EXCEPTION 'A paid-out payable is final'; END IF;
 IF OLD.released_at IS NOT NULL AND ROW(NEW.refund_amount,NEW.released_amount,NEW.released_at) IS DISTINCT FROM ROW(OLD.refund_amount,OLD.released_amount,OLD.released_at)
   THEN RAISE EXCEPTION 'A released payable is credited once and then frozen'; END IF;
 RETURN NEW;
END $$;
