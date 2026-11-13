-- A session is now an access token (short life, sent with every request) plus a refresh token (single use, replaced at every refresh).
-- refresh_token_hash keeps holding the CURRENT refresh token; the one it replaced is remembered so that a replay of an old refresh token is detected and the whole session is revoked.
-- Sessions created before this migration have no access token: their refresh_token_hash keeps working as the bearer until the session ends.
ALTER TABLE auth_sessions
  ADD COLUMN access_token_hash text,
  ADD COLUMN access_expires_at timestamptz,
  ADD COLUMN previous_refresh_hash text,
  ADD COLUMN rotated_at timestamptz,
  ADD COLUMN refresh_count integer NOT NULL DEFAULT 0;

ALTER TABLE auth_sessions
  ADD CONSTRAINT auth_sessions_access_hash_format CHECK (access_token_hash IS NULL OR access_token_hash ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT auth_sessions_previous_hash_format CHECK (previous_refresh_hash IS NULL OR previous_refresh_hash ~ '^[0-9a-f]{64}$'),
  ADD CONSTRAINT auth_sessions_access_pair CHECK ((access_token_hash IS NULL) = (access_expires_at IS NULL));

CREATE UNIQUE INDEX auth_sessions_access_token_uq ON auth_sessions (access_token_hash) WHERE access_token_hash IS NOT NULL;
CREATE INDEX auth_sessions_previous_refresh ON auth_sessions (previous_refresh_hash) WHERE previous_refresh_hash IS NOT NULL;
