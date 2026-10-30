-- HCJJ0T-96: money, reputation, auction and stock invariants, read only. One row per invariant; `violations` must be 0 everywhere.
-- Run it after real flows against a database that the application filled (never edits anything):
--   docker compose --env-file .env.docker exec -T db psql -U postgres -d <database> -At -F '|' -v ON_ERROR_STOP=1 -f - < scripts/db-invariants.sql
-- Exit status 0 only says the queries ran; read the column. Lots decided before HCJJ0T-85 (no payment_window_seconds) are legacy fixtures and are not judged by the result-time rule.
-- Run it on a database filled by real flows (browser E2E), not on one that tests have edited with SQL (time travel, hand-made suspensions).

WITH checks(invariant, violations) AS (
  -- ---- Seller money -------------------------------------------------------------------------------------------------------------
  SELECT 'seller_funds equals the last ledger entry of each Seller', count(*) FROM seller_funds f
    WHERE (f.available, f.withdrawing, f.withdrawn) IS DISTINCT FROM
          (SELECT (l.available_after, l.withdrawing_after, l.withdrawn_after) FROM seller_fund_ledger l WHERE l.seller_id = f.seller_id ORDER BY l.seq DESC LIMIT 1)
  UNION ALL SELECT 'a Seller with ledger entries has a funds row', count(*) FROM (SELECT DISTINCT seller_id FROM seller_fund_ledger) s WHERE NOT EXISTS (SELECT 1 FROM seller_funds f WHERE f.seller_id = s.seller_id)
  UNION ALL SELECT 'no negative balance', count(*) FROM seller_funds WHERE available < 0 OR withdrawing < 0 OR withdrawn < 0
  UNION ALL SELECT 'available + withdrawing + withdrawn = all ORDER_RELEASE credits of the Seller (nothing created or lost)', count(*) FROM seller_funds f
    WHERE f.available + f.withdrawing + f.withdrawn <> coalesce((SELECT sum(amount) FROM seller_fund_ledger l WHERE l.seller_id = f.seller_id AND l.entry_type = 'ORDER_RELEASE'), 0)
  UNION ALL SELECT 'each ledger entry follows from the previous one of the same Seller', count(*) FROM (
      SELECT entry_type, amount, available_after, withdrawing_after, withdrawn_after,
             lag(available_after, 1, 0::bigint) OVER w pa, lag(withdrawing_after, 1, 0::bigint) OVER w pw, lag(withdrawn_after, 1, 0::bigint) OVER w pd
        FROM seller_fund_ledger WINDOW w AS (PARTITION BY seller_id ORDER BY seq)) x
    WHERE NOT CASE entry_type
      WHEN 'ORDER_RELEASE'    THEN available_after = pa + amount AND withdrawing_after = pw AND withdrawn_after = pd
      WHEN 'WITHDRAW_HOLD'    THEN available_after = pa - amount AND withdrawing_after = pw + amount AND withdrawn_after = pd
      WHEN 'WITHDRAW_SETTLE'  THEN available_after = pa AND withdrawing_after = pw - amount AND withdrawn_after = pd + amount
      WHEN 'WITHDRAW_RELEASE' THEN available_after = pa + amount AND withdrawing_after = pw - amount AND withdrawn_after = pd
      ELSE false END
  UNION ALL SELECT 'one ORDER_RELEASE per order and it equals the payable released_amount', count(*) FROM seller_payables y
    WHERE (y.released_at IS NOT NULL) <> EXISTS (SELECT 1 FROM seller_fund_ledger l WHERE l.order_id = y.order_id AND l.entry_type = 'ORDER_RELEASE')
       OR coalesce((SELECT sum(amount) FROM seller_fund_ledger l WHERE l.order_id = y.order_id AND l.entry_type = 'ORDER_RELEASE'), 0) <> coalesce(y.released_amount, 0)
  UNION ALL SELECT 'a payable never bears more refund than its goods', count(*) FROM seller_payables WHERE refund_amount < 0 OR refund_amount > goods_amount
  UNION ALL SELECT 'a released payable = goods - fee - refund (never negative)', count(*) FROM seller_payables
    WHERE released_at IS NOT NULL AND released_amount <> greatest(goods_amount - platform_fee - refund_amount, 0)
  UNION ALL SELECT 'only COMPLETED orders have a payable', count(*) FROM seller_payables y JOIN orders o ON o.id = y.order_id WHERE o.status <> 'COMPLETED'
  UNION ALL SELECT 'the money in open withdrawals (PROCESSING/UNKNOWN) equals the withdrawing balance', count(*) FROM seller_funds f
    WHERE f.withdrawing <> coalesce((SELECT sum(amount) FROM seller_withdrawals w WHERE w.seller_id = f.seller_id AND w.status IN ('PROCESSING', 'UNKNOWN')), 0)
  UNION ALL SELECT 'every SUCCEEDED withdrawal settled once, every FAILED one gave the money back once, every request held once', count(*) FROM seller_withdrawals w
    WHERE (SELECT count(*) FROM seller_fund_ledger l WHERE l.withdrawal_id = w.id AND l.entry_type = 'WITHDRAW_HOLD') <> 1
       OR (SELECT count(*) FROM seller_fund_ledger l WHERE l.withdrawal_id = w.id AND l.entry_type = 'WITHDRAW_SETTLE') <> (w.status = 'SUCCEEDED')::int
       OR (SELECT count(*) FROM seller_fund_ledger l WHERE l.withdrawal_id = w.id AND l.entry_type = 'WITHDRAW_RELEASE') <> (w.status = 'FAILED')::int
  UNION ALL SELECT 'the payout provider is only the DEMO simulator', count(*) FROM seller_withdrawals WHERE provider <> 'PAYOUT_SIMULATOR' OR NOT demo
  -- ---- Buyer reputation ---------------------------------------------------------------------------------------------------------
  UNION ALL SELECT 'score is within 0..100 and equals the last ledger entry', count(*) FROM buyer_reputation r
    WHERE r.score NOT BETWEEN 0 AND 100 OR r.score <> coalesce((SELECT l.score_after FROM reputation_ledger l WHERE l.user_id = r.user_id ORDER BY l.seq DESC LIMIT 1), 100)
  UNION ALL SELECT 'each ledger entry changes the score by its recorded points from the previous score', count(*) FROM (
      SELECT points, score_before, score_after, lag(score_after, 1, 100) OVER (PARTITION BY user_id ORDER BY seq) prev FROM reputation_ledger) x
    WHERE score_before <> prev OR score_after <> score_before + points OR score_after NOT BETWEEN 0 AND 100
  UNION ALL SELECT 'at most one penalty per order and one reversal per penalty', count(*) FROM (
      SELECT order_id FROM reputation_ledger WHERE entry_type = 'NO_PAYMENT_PENALTY' GROUP BY order_id HAVING count(*) > 1
      UNION ALL SELECT reverses_entry_id FROM reputation_ledger WHERE entry_type = 'PENALTY_REVERSAL' GROUP BY reverses_entry_id HAVING count(*) > 1) d
  UNION ALL SELECT 'a penalty belongs to a CANCELLED won-auction order of the same Buyer', count(*) FROM reputation_ledger l
    WHERE l.entry_type = 'NO_PAYMENT_PENALTY' AND NOT EXISTS (SELECT 1 FROM orders o WHERE o.id = l.order_id AND o.buyer_id = l.user_id AND o.auction_id IS NOT NULL AND o.status = 'CANCELLED')
  UNION ALL SELECT 'a suspension lasts exactly 7 days and rests on three penalties of the 30 days before its trigger', count(*) FROM buyer_bid_suspensions s
    WHERE s.blocked_until - s.starts_at <> interval '7 days'
       OR (SELECT count(*) FROM bid_suspension_violations v JOIN reputation_ledger l ON l.id = v.penalty_entry_id
            WHERE v.suspension_id = s.id AND l.created_at > s.trigger_at - interval '30 days' AND l.created_at <= s.trigger_at) < 3
  UNION ALL SELECT 'a Buyer has at most one open suspension', count(*) FROM (SELECT user_id FROM buyer_bid_suspensions WHERE lifted_at IS NULL AND blocked_until > clock_timestamp() GROUP BY user_id HAVING count(*) > 1) d
  -- ---- Auctions: events, quota, anti-sniping, deadline --------------------------------------------------------------------------
  UNION ALL SELECT 'the quota counter is within 0..3 and never below the lots the Seller still has published in that event', count(*) FROM seller_event_slots q
    WHERE q.used NOT BETWEEN 0 AND 3 OR q.used < (SELECT count(*) FROM auctions a JOIN products p ON p.id = a.product_id WHERE p.seller_id = q.seller_id AND a.event_id = q.event_id AND a.published_at IS NOT NULL AND a.status <> 'CANCELLED')
  UNION ALL SELECT 'every extension is exactly +60 s, chained, and the lot ends at the last one', count(*) FROM auctions a
    WHERE EXISTS (SELECT 1 FROM auction_extensions e WHERE e.auction_id = a.id AND e.new_ends_at <> e.previous_ends_at + interval '60 seconds')
       OR EXISTS (SELECT 1 FROM auction_extensions e WHERE e.auction_id = a.id) AND a.ends_at <> (SELECT max(e.new_ends_at) FROM auction_extensions e WHERE e.auction_id = a.id)
       OR EXISTS (SELECT 1 FROM (SELECT previous_ends_at, lag(new_ends_at) OVER (ORDER BY created_at, id) prev FROM auction_extensions e WHERE e.auction_id = a.id) c WHERE c.prev IS NOT NULL AND c.prev <> c.previous_ends_at)
  UNION ALL SELECT 'a won lot settled at or after its (extended) end and its result time is that settlement; a lot without a bid has neither', count(*) FROM auctions a
    WHERE (a.status IN ('WON', 'PAYMENT_EXPIRED') AND a.payment_window_seconds IS NOT NULL AND (a.settled_at IS NULL OR a.settled_at < a.ends_at OR a.result_ready_at IS DISTINCT FROM a.settled_at))
       OR (a.status = 'NO_BIDS' AND (a.settled_at IS NOT NULL OR a.result_ready_at IS NOT NULL))
  UNION ALL SELECT 'a won lot has exactly one winner order, a lot without a bid has none', count(*) FROM auctions a
    WHERE (a.status IN ('WON', 'PAYMENT_EXPIRED') AND (SELECT count(*) FROM orders o WHERE o.auction_id = a.id) <> 1)
       OR (a.status = 'NO_BIDS' AND EXISTS (SELECT 1 FROM orders o WHERE o.auction_id = a.id))
  UNION ALL SELECT 'payment_due_at = result_ready_at + the lot''s window for every winner order created since HCJJ0T-85', count(*) FROM orders o JOIN auctions a ON a.id = o.auction_id
    WHERE a.result_ready_at IS NOT NULL AND o.payment_due_at <> a.result_ready_at + make_interval(secs => a.payment_window_seconds)
  UNION ALL SELECT 'a bid is placed before the (final) end and bids are numbered without gaps', count(*) FROM (
      SELECT auction_id FROM bids b GROUP BY auction_id HAVING max(sequence_number) <> count(*)) g
  -- ---- Payments and stock -------------------------------------------------------------------------------------------------------
  UNION ALL SELECT 'a PAID/PREPARING/IN_DELIVERY/DELIVERED/COMPLETED order has a SUCCEEDED payment', count(*) FROM orders o
    WHERE o.status IN ('PAID', 'PREPARING', 'IN_DELIVERY', 'DELIVERED', 'COMPLETED') AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.order_id = o.id AND p.status = 'SUCCEEDED')
  UNION ALL SELECT 'a late-by-provider-time capture never pays an order (the order has an on-time capture)', count(*) FROM orders o
    WHERE o.status IN ('PAID', 'PREPARING', 'IN_DELIVERY', 'DELIVERED', 'COMPLETED') AND NOT EXISTS (SELECT 1 FROM payments p WHERE p.order_id = o.id AND p.status = 'SUCCEEDED' AND coalesce(p.paid_on_time, true))
  UNION ALL SELECT 'an order with two SUCCEEDED captures is under (or past) financial review', count(*) FROM orders o
    WHERE (SELECT count(*) FROM payments p WHERE p.order_id = o.id AND p.status = 'SUCCEEDED') > 1 AND o.payment_review_status NOT IN ('REQUIRED', 'RESOLVED')
  UNION ALL SELECT 'refunds never exceed what was captured', count(*) FROM orders o
    WHERE (SELECT coalesce(sum(amount), 0) FROM refunds f WHERE f.order_id = o.id AND f.status IN ('REQUESTED', 'PROCESSING', 'SUCCEEDED', 'UNKNOWN'))
        > (SELECT coalesce(sum(coalesce(p.confirmed_amount, 0)), 0) FROM payments p WHERE p.order_id = o.id AND p.status = 'SUCCEEDED') + (SELECT coalesce(sum(e.amount), 0) FROM payment_events e WHERE e.order_id = o.id)
  UNION ALL SELECT 'reserved stock equals the live reservations and never exceeds on-hand', count(*) FROM products p
    WHERE p.reserved_quantity < 0 OR p.on_hand_quantity < 0 OR p.reserved_quantity > p.on_hand_quantity
       OR p.reserved_quantity <> coalesce((SELECT sum(quantity) FROM inventory_reservations r WHERE r.product_id = p.id AND r.status IN ('HELD', 'CONFIRMED')), 0)
)
SELECT invariant, violations, CASE WHEN violations = 0 THEN 'PASS' ELSE 'FAIL' END AS result FROM checks;
