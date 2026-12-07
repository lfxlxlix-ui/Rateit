ALTER TABLE player_stats
  ADD COLUMN IF NOT EXISTS hours_source TEXT,
  ADD COLUMN IF NOT EXISTS hours_checked_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS hours_check_error TEXT;

CREATE INDEX IF NOT EXISTS idx_player_stats_hours_due
  ON player_stats (hours_checked_at)
  WHERE verified_hours IS NOT NULL;
