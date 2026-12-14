-- One-time links that prove a student owns their KSU email (FR-2).
-- Owned by the auth module.
CREATE TABLE email_verifications (
  -- SHA-256 hash of the token in the emailed link (same idea as sessions).
  token_hash  TEXT PRIMARY KEY,

  user_id     BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,

  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL
);

CREATE INDEX email_verifications_user_id_idx ON email_verifications (user_id);
