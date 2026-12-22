-- One-time OAuth state and handoff tickets for social sign-in.
CREATE TABLE IF NOT EXISTS oauth_login_attempts (
  state_hash CHAR(64) PRIMARY KEY,
  provider VARCHAR(20) NOT NULL CHECK (provider IN ('google')),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  ticket_hash CHAR(64) UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_oauth_login_attempts_expiry ON oauth_login_attempts(expires_at);
