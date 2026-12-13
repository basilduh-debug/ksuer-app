-- Accounts for students, clubs and admins. Owned by the auth/profiles modules.
CREATE TABLE users (
  -- The database generates ids; the app never makes them up.
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

  -- Stored lowercase so "Ali@..." and "ali@..." can't be two accounts.
  email             TEXT NOT NULL UNIQUE
                    CHECK (email = lower(email)),

  -- bcrypt hash, never the password itself.
  password_hash     TEXT NOT NULL,

  -- Exactly one role per account (FR-4).
  role              TEXT NOT NULL DEFAULT 'student'
                    CHECK (role IN ('student', 'club', 'admin')),

  name              TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 50),

  -- Lowercase letters, digits and underscores, 3 to 20 characters.
  username          TEXT NOT NULL UNIQUE
                    CHECK (username ~ '^[a-z0-9_]{3,20}$'),

  college           TEXT,
  major             TEXT,
  bio               TEXT CHECK (char_length(bio) <= 160),
  avatar_url        TEXT,

  -- NULL until the student clicks the link in the verification email (FR-2).
  email_verified_at TIMESTAMPTZ,

  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
