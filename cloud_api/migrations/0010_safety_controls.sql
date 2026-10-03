-- Safety controls for the friends feed.
--
-- A block is bilateral at read time: neither person can find the other, add
-- the other, or see the other's shared cards. Reports are deliberately kept
-- separate from the content they concern, so a report never edits or exposes
-- somebody else's library.

CREATE TABLE IF NOT EXISTS user_blocks (
  blocker_id TEXT NOT NULL,
  blocked_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (blocker_id, blocked_id)
);
CREATE INDEX IF NOT EXISTS idx_user_blocks_blocked ON user_blocks(blocked_id);

CREATE TABLE IF NOT EXISTS safety_reports (
  id TEXT PRIMARY KEY,
  reporter_id TEXT NOT NULL,
  target_user_id TEXT NOT NULL,
  selection_id TEXT,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_safety_reports_status ON safety_reports(status, created_at);
CREATE INDEX IF NOT EXISTS idx_safety_reports_target ON safety_reports(target_user_id, created_at);

-- Sharing must be a deliberate choice. Existing accounts are made private
-- until their owner turns sharing back on in Settings; future accounts are
-- inserted with share_feed = 0 by the Worker.
UPDATE users SET share_feed = 0;
