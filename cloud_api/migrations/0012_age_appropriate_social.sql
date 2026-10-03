-- Only the date at which social features become available is retained. The
-- birth date used to calculate it is never stored. This lets a child account
-- become eligible automatically without exposing their exact date of birth.
ALTER TABLE users ADD COLUMN social_unlock_at TEXT;
ALTER TABLE users ADD COLUMN age_gate_completed_at TEXT;
ALTER TABLE users ADD COLUMN guardian_acknowledged_at TEXT;
