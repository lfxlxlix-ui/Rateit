-- Add VK ID OAuth 2.1 PKCE support.
ALTER TABLE oauth_login_attempts
  DROP CONSTRAINT IF EXISTS oauth_login_attempts_provider_check;

ALTER TABLE oauth_login_attempts
  ADD CONSTRAINT oauth_login_attempts_provider_check
  CHECK (provider IN ('google', 'yandex', 'vk'));

ALTER TABLE oauth_login_attempts
  ADD COLUMN IF NOT EXISTS pkce_verifier TEXT;
