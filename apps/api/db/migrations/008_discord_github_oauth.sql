-- Add Discord and GitHub OAuth providers while preserving VK ID support.
ALTER TABLE oauth_login_attempts
  DROP CONSTRAINT IF EXISTS oauth_login_attempts_provider_check;

ALTER TABLE oauth_login_attempts
  ADD CONSTRAINT oauth_login_attempts_provider_check
  CHECK (provider IN ('google', 'yandex', 'vk', 'discord', 'github'));

ALTER TABLE oauth_login_attempts
  ADD COLUMN IF NOT EXISTS pkce_verifier TEXT;
