-- Public sharing is user-generated content. Keep a durable record that the
-- account accepted the community rules before it can publish to its feed.
ALTER TABLE users ADD COLUMN ugc_terms_accepted_at TEXT;
