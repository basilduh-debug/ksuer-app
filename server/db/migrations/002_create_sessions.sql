-- One row per logged-in browser. Logging out, banning or deleting an
-- account removes rows here, which ends those logins immediately.
CREATE TABLE sessions (
  -- SHA-256 hash of the random token in the user's cookie. We store only
  -- the hash, so a leaked copy of this table can't be used to log in.
  id          TEXT PRIMARY KEY,

  -- Deleting a user deletes all their sessions too.
  user_id     BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,

  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL
);

-- Speeds up "log this user out everywhere".
CREATE INDEX sessions_user_id_idx ON sessions (user_id);
