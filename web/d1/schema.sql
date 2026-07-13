-- UnderstandTech D1 schema (SQLite)
-- Canonical reference. Wrangler applies d1/migrations/0001_initial.sql (same content).
--
-- Local init:
--   cd web
--   npm run db:migrate:local
-- Remote (production):
--   npm run db:migrate:remote

-- ── Users ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ── Certification progress ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS certification_progress (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  certification_slug TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'not_started'
    CHECK (status IN ('not_started', 'in_progress', 'ready', 'certified')),
  mastery_pct INTEGER NOT NULL DEFAULT 0 CHECK (mastery_pct BETWEEN 0 AND 100),
  modules_completed INTEGER NOT NULL DEFAULT 0,
  modules_total INTEGER NOT NULL DEFAULT 0,
  started_at TEXT,
  certified_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, certification_slug)
);

CREATE INDEX IF NOT EXISTS idx_cert_progress_user ON certification_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_cert_progress_slug ON certification_progress(certification_slug);

-- ── Scores (assessment attempts) ─────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS scores (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  certification_slug TEXT NOT NULL,
  assessment_id TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0),
  max_score INTEGER NOT NULL CHECK (max_score > 0),
  passed INTEGER NOT NULL DEFAULT 0 CHECK (passed IN (0, 1)),
  confidence_weight REAL NOT NULL DEFAULT 1.0,
  attempted_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_scores_user ON scores(user_id);
CREATE INDEX IF NOT EXISTS idx_scores_cert ON scores(user_id, certification_slug);

-- ── Gamification streaks ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS gamification_streaks (
  user_id TEXT PRIMARY KEY NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_activity_date TEXT,
  total_xp INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ── Platform aggregates (homepage stats) ─────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform_stats (
  key TEXT PRIMARY KEY NOT NULL,
  value INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO platform_stats (key, value) VALUES
  ('active_learners', 0),
  ('cert_pass_rate', 0),
  ('course_modules', 0),
  ('average_rating', 0);

-- ── Background job log ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS job_log (
  id TEXT PRIMARY KEY NOT NULL,
  job_type TEXT NOT NULL,
  payload TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_job_log_status ON job_log(status);
