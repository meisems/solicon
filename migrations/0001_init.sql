-- Solicon ($LEX) initial schema for Cloudflare D1

CREATE TABLE IF NOT EXISTS term_votes (
  slug TEXT PRIMARY KEY,
  votes INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS vote_receipts (
  receipt_key TEXT PRIMARY KEY,
  slug TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  entry_type TEXT NOT NULL DEFAULT 'term',
  term TEXT NOT NULL,
  phonetic TEXT,
  part_of_speech TEXT NOT NULL,
  category TEXT NOT NULL,
  definition TEXT NOT NULL,
  example TEXT NOT NULL,
  aliases TEXT,
  submitted_by TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_submissions_status_created
  ON submissions(status, created_at);

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_reset_at
  ON rate_limits(reset_at);
