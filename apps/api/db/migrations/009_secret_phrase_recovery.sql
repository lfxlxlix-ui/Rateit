ALTER TABLE users ADD COLUMN IF NOT EXISTS recovery_secret_hash TEXT;

CREATE TABLE IF NOT EXISTS password_recovery_attempts (
  id BIGSERIAL PRIMARY KEY,
  login_name TEXT NOT NULL,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS password_recovery_attempts_login_time_idx
  ON password_recovery_attempts (lower(login_name), attempted_at DESC);
