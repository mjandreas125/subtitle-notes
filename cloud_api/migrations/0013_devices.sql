-- The devices an account is signed in on. A free account may have two in use
-- at once; Pro has no ceiling. Every sign-in - Google on the phone, the web
-- library, a code approved from another device - opens a row here, and the
-- session it issues names that row, so disconnecting a device ends its session
-- for real rather than only forgetting it on the screen.
--
-- Sessions issued before this table existed carry no device. They are given
-- one the first time they are used, so they count too, and nobody signed in
-- today is signed out by the change.
CREATE TABLE IF NOT EXISTS devices (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  -- Set instead of deleting for sessions from before this table: they carry
  -- no device of their own, and without the row they would simply come back.
  revoked_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_devices_user ON devices (user_id, last_seen_at);
