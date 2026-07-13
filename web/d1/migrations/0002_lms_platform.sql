-- LMS platform tables (replaces Moodle custom plugins on Azure)

CREATE TABLE IF NOT EXISTS certifications (
  id TEXT PRIMARY KEY NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  exam_code TEXT,
  blueprint_version TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS cert_domains (
  id TEXT PRIMARY KEY NOT NULL,
  certification_id TEXT NOT NULL REFERENCES certifications(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  weight_pct INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS cert_objectives (
  id TEXT PRIMARY KEY NOT NULL,
  domain_id TEXT NOT NULL REFERENCES cert_domains(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY NOT NULL,
  certification_id TEXT REFERENCES certifications(id),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY NOT NULL,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  objective_id TEXT REFERENCES cert_objectives(id),
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  html_body TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE (course_id, slug)
);

CREATE TABLE IF NOT EXISTS objective_mastery (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  objective_id TEXT NOT NULL REFERENCES cert_objectives(id) ON DELETE CASCADE,
  score REAL NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, objective_id)
);

CREATE TABLE IF NOT EXISTS aitutor_conversations (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  activity_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS aitutor_messages (
  id TEXT PRIMARY KEY NOT NULL,
  conversation_id TEXT NOT NULL REFERENCES aitutor_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_aitutor_messages_conv ON aitutor_messages(conversation_id);

CREATE TABLE IF NOT EXISTS rag_embeddings (
  id TEXT PRIMARY KEY NOT NULL,
  course_id TEXT NOT NULL,
  source_type TEXT NOT NULL,
  content TEXT NOT NULL,
  embedding_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_rag_course ON rag_embeddings(course_id);

CREATE TABLE IF NOT EXISTS study_plans (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  certification_id TEXT NOT NULL REFERENCES certifications(id),
  plan_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tutor_usage (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  course_id INTEGER NOT NULL,
  route TEXT NOT NULL,
  prompt_tokens INTEGER NOT NULL DEFAULT 0,
  completion_tokens INTEGER NOT NULL DEFAULT 0,
  total_tokens INTEGER NOT NULL DEFAULT 0,
  provider TEXT,
  tier TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ctf_labs (
  id TEXT PRIMARY KEY NOT NULL,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  html_body TEXT NOT NULL,
  flag_regex TEXT NOT NULL,
  xp_award INTEGER NOT NULL DEFAULT 100,
  UNIQUE (course_id, slug)
);

CREATE TABLE IF NOT EXISTS ctf_submissions (
  id TEXT PRIMARY KEY NOT NULL,
  lab_id TEXT NOT NULL REFERENCES ctf_labs(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  success INTEGER NOT NULL CHECK (success IN (0, 1)),
  attempted_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Seed certification tracks
INSERT OR IGNORE INTO certifications (id, slug, name, exam_code) VALUES
  ('cert-sec701', 'sec701', 'CompTIA Security+ SY0-701', 'SY0-701'),
  ('cert-net009', 'net009', 'CompTIA Network+ N10-009', 'N10-009'),
  ('cert-aplus', 'aplus', 'CompTIA A+', '220-1101/1102');

INSERT OR IGNORE INTO courses (id, certification_id, slug, title, summary) VALUES
  ('course-sec701', 'cert-sec701', 'sec701', 'Security+ SY0-701', 'CompTIA Security+ certification track'),
  ('course-net009', 'cert-net009', 'net009', 'Network+ N10-009', 'CompTIA Network+ certification track'),
  ('course-aplus', 'cert-aplus', 'aplus', 'CompTIA A+', 'CompTIA A+ certification track');

-- Extend users for auth (idempotent via try/catch pattern not available — use pragma)
ALTER TABLE users ADD COLUMN password_hash TEXT;
ALTER TABLE users ADD COLUMN tier TEXT NOT NULL DEFAULT 'standard';
