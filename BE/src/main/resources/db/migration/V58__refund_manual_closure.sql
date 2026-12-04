-- A VNPAY refund that stays UNKNOWN (the refund API never gave an authentic answer and querydr cannot be matched to it) may be closed by hand, but only on written evidence from the provider side and by a
-- person who neither requested nor approved the refund. The closure is its own immutable record: who closed it, what evidence they relied on, and what they decided. It never replaces the automatic
-- path: the refund request is still never resent, and a later authentic answer cannot reopen a closed refund.

CREATE TABLE refund_manual_closures (
  refund_id uuid NOT NULL PRIMARY KEY,
  outcome text NOT NULL,
  evidence_kind text NOT NULL,
  evidence_ref text NOT NULL,
  note text NOT NULL,
  closed_by uuid NOT NULL,
  created_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  CONSTRAINT refund_manual_closures_outcome CHECK (outcome IN ('SUCCEEDED', 'FAILED')),
  CONSTRAINT refund_manual_closures_kind CHECK (evidence_kind IN ('VNPAY_PORTAL', 'VNPAY_SUPPORT', 'BANK_STATEMENT')),
  CONSTRAINT refund_manual_closures_ref CHECK (length(btrim(evidence_ref)) >= 6),
  CONSTRAINT refund_manual_closures_note CHECK (length(btrim(note)) >= 20),
  -- "No refund exists" cannot be shown by a portal screen that simply lacks a line (it may only be late): it needs VNPAY's or the bank's own written word.
  CONSTRAINT refund_manual_closures_failed_proof CHECK (outcome = 'SUCCEEDED' OR evidence_kind IN ('VNPAY_SUPPORT', 'BANK_STATEMENT')),
  CONSTRAINT refund_manual_closures_refund_fk FOREIGN KEY (refund_id) REFERENCES refunds (id) ON DELETE RESTRICT,
  CONSTRAINT refund_manual_closures_user_fk FOREIGN KEY (closed_by) REFERENCES users (id)
);
CREATE TRIGGER immutable_refund_manual_closures BEFORE UPDATE OR DELETE ON refund_manual_closures FOR EACH ROW EXECUTE FUNCTION deny_history_change();

GRANT SELECT, INSERT ON refund_manual_closures TO nexus_app;
