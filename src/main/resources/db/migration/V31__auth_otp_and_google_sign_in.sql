-- E-mail one-time codes (OTP) and Google sign-in. Additive only: V1..V30 are untouched and no existing column changes meaning.
-- A code is six digits, short-lived and single-use. Only an HMAC of it is stored (keyed by the server signing key, bound to the challenge id); a database leak never reveals a usable code.
-- A REGISTER challenge also carries the validated sign-up (password already hashed) until the address is proven; the account row is created only after that, so an unverified address never owns an account.
-- Challenges with no user_id and no payload are decoys: they make "unknown e-mail" answer exactly like "known e-mail".

CREATE TABLE auth_otp_challenges (
  id uuid NOT NULL PRIMARY KEY,
  purpose text NOT NULL CHECK (purpose IN ('REGISTER', 'LOGIN', 'RESET')),
  email text NOT NULL CHECK (email = lower(btrim(email))),
  user_id uuid,
  code_hash text NOT NULL CHECK (code_hash ~ '^[0-9a-f]{64}$'),
  payload text,
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  max_attempts integer NOT NULL CHECK (max_attempts BETWEEN 1 AND 20),
  resend_count integer NOT NULL DEFAULT 0 CHECK (resend_count >= 0),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  last_sent_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  CHECK (expires_at > created_at)
);
ALTER TABLE auth_otp_challenges ADD CONSTRAINT auth_otp_challenges_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX auth_otp_challenges_by_created ON auth_otp_challenges (created_at);
GRANT SELECT, INSERT, UPDATE, DELETE ON auth_otp_challenges TO nexus_app;

-- Identity at an external provider (Google: subject = the stable "sub" claim). One provider identity belongs to one account and an account has at most one identity per provider.
CREATE TABLE user_identities (
  provider text NOT NULL CHECK (provider IN ('GOOGLE')),
  subject text NOT NULL CHECK (length(subject) BETWEEN 1 AND 255),
  user_id uuid NOT NULL,
  email text NOT NULL CHECK (email = lower(btrim(email))),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (provider, subject),
  CONSTRAINT user_identities_one_per_provider UNIQUE (provider, user_id)
);
ALTER TABLE user_identities ADD CONSTRAINT user_identities_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED;
GRANT SELECT, INSERT ON user_identities TO nexus_app;

-- Structure first (see V17): every ALTER of users comes before any UPDATE of it.
ALTER TABLE users ADD COLUMN email_verified_at timestamptz;
ALTER TABLE users ADD COLUMN otp_exempt boolean NOT NULL DEFAULT false;

-- The shipped demo identities (@nexus-demo.invalid cannot receive mail) keep signing in with the password alone. The flag is data, not a rule about the domain:
-- nobody can register such an account later, and a new account never gets it.
UPDATE users SET otp_exempt = true WHERE email LIKE '%@nexus-demo.invalid';
