-- Holder review & auto-listing for Solicon ($SOLICON) submissions
ALTER TABLE submissions ADD COLUMN approvals INTEGER NOT NULL DEFAULT 0;
ALTER TABLE submissions ADD COLUMN listed_at TEXT;
ALTER TABLE submissions ADD COLUMN slug TEXT;

CREATE TABLE IF NOT EXISTS submission_approvals (
  submission_id TEXT NOT NULL,
  wallet TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (submission_id, wallet)
);

CREATE INDEX IF NOT EXISTS idx_submissions_approved
  ON submissions(status, listed_at DESC);
