-- Hashed, scoped login and password-guess counters used by the identity auth endpoints.
CREATE TABLE identity.auth_throttle (
    scope VARCHAR(40) NOT NULL,
    key_hash CHAR(64) NOT NULL,
    attempts INTEGER NOT NULL CHECK (attempts >= 0),
    window_started_at TIMESTAMPTZ NOT NULL,
    blocked_until TIMESTAMPTZ,
    PRIMARY KEY (scope, key_hash)
);

CREATE INDEX auth_throttle_blocked_idx ON identity.auth_throttle (blocked_until) WHERE blocked_until IS NOT NULL;
