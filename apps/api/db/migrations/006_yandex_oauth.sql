-- Allow Yandex ID OAuth attempts alongside Google OAuth.
ALTER TABLE oauth_login_attempts
  DROP CONSTRAINT IF EXISTS oauth_login_attempts_provider_check;

ALTER TABLE oauth_login_attempts
  ADD CONSTRAINT oauth_login_attempts_provider_check
  CHECK (provider IN ('google', 'yandex'));
