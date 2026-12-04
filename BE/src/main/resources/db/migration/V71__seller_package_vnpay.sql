-- 27/11/2026: a seller whose available balance is too small can pay a VIP/Pro package straight through VNPAY.
-- The money goes to the platform for the package; the seller's own funds and their ledger are not touched.

CREATE TABLE seller_package_payments (
  id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
  seller_id uuid NOT NULL,
  package_code text NOT NULL CHECK (package_code IN ('VIP', 'PRO')),
  amount bigint NOT NULL CHECK (amount > 0),
  request_key text NOT NULL,
  merchant_reference text NOT NULL UNIQUE,
  status text NOT NULL CHECK (status IN ('PENDING', 'UNKNOWN', 'SUCCEEDED', 'FAILED')),
  provider_transaction_id text,
  verified_at timestamptz,
  reconciliation_due_at timestamptz,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT seller_package_payments_key_uq UNIQUE (seller_id, request_key),
  CONSTRAINT seller_package_payments_success CHECK ((status = 'SUCCEEDED') = (verified_at IS NOT NULL AND provider_transaction_id IS NOT NULL))
);
ALTER TABLE seller_package_payments ADD CONSTRAINT seller_package_payments_seller_fk FOREIGN KEY (seller_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX seller_package_payments_due ON seller_package_payments (reconciliation_due_at) WHERE status IN ('PENDING', 'UNKNOWN');
CREATE TRIGGER retain_seller_package_payments BEFORE DELETE ON seller_package_payments FOR EACH ROW EXECUTE FUNCTION deny_history_change();

ALTER TABLE provider_references DROP CONSTRAINT provider_references_flow_values;
ALTER TABLE provider_references ADD CONSTRAINT provider_references_flow_values CHECK (flow IN ('ORDER_PAYMENT', 'WALLET_TOPUP', 'SELLER_PACKAGE'));
ALTER TABLE provider_transactions DROP CONSTRAINT provider_transactions_flow_values;
ALTER TABLE provider_transactions ADD CONSTRAINT provider_transactions_flow_values CHECK (flow IN ('ORDER_PAYMENT', 'WALLET_TOPUP', 'SELLER_PACKAGE'));

GRANT SELECT, INSERT, UPDATE ON seller_package_payments TO nexus_app;
