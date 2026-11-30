-- Who agreed to which version of which document, and when (SRS UI-002; owner, 27/11/2026). Written once, never changed. Additive, forward only.
CREATE TABLE user_consents (
  user_id uuid NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  document text NOT NULL CHECK (document IN ('TERMS', 'PRIVACY', 'AUCTION', 'SELLER')),
  version text NOT NULL CHECK (length(btrim(version)) BETWEEN 1 AND 20),
  accepted_at timestamptz DEFAULT clock_timestamp() NOT NULL,
  PRIMARY KEY (user_id, document, version)
);
CREATE TRIGGER immutable_user_consents BEFORE UPDATE OR DELETE ON user_consents FOR EACH ROW EXECUTE FUNCTION deny_history_change();
GRANT SELECT, INSERT ON user_consents TO nexus_app;
