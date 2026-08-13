import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  unique,
} from "drizzle-orm/sqlite-core";

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey().notNull(),
    email: text("email").notNull().unique(),
    displayName: text("display_name"),
    passwordHash: text("password_hash"),
    tier: text("tier").notNull().default("standard"),
    createdAt: text("created_at").notNull().default("(datetime('now'))"),
    updatedAt: text("updated_at").notNull().default("(datetime('now'))"),
  },
  (table) => [index("idx_users_email").on(table.email)],
);

export const certifications = sqliteTable("certifications", {
  id: text("id").primaryKey().notNull(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  examCode: text("exam_code"),
  blueprintVersion: text("blueprint_version"),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});

export const certDomains = sqliteTable("cert_domains", {
  id: text("id").primaryKey().notNull(),
  certificationId: text("certification_id")
    .notNull()
    .references(() => certifications.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  weightPct: integer("weight_pct").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const certObjectives = sqliteTable("cert_objectives", {
  id: text("id").primaryKey().notNull(),
  domainId: text("domain_id")
    .notNull()
    .references(() => certDomains.id, { onDelete: "cascade" }),
  code: text("code").notNull(),
  title: text("title").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const courses = sqliteTable("courses", {
  id: text("id").primaryKey().notNull(),
  certificationId: text("certification_id").references(() => certifications.id),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  summary: text("summary"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});

export const lessons = sqliteTable(
  "lessons",
  {
    id: text("id").primaryKey().notNull(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    objectiveId: text("objective_id").references(() => certObjectives.id),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    htmlBody: text("html_body").notNull(),
    /** Cloudflare Stream UID — signed server-side; never render raw in HTML. */
    streamVideoId: text("stream_video_id"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [unique().on(table.courseId, table.slug)],
);

export const lessonProgress = sqliteTable(
  "lesson_progress",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    completedAt: text("completed_at").notNull().default("(datetime('now'))"),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.lessonId] }),
    index("idx_lesson_progress_user").on(table.userId),
  ],
);

export const objectiveMastery = sqliteTable(
  "objective_mastery",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    objectiveId: text("objective_id")
      .notNull()
      .references(() => certObjectives.id, { onDelete: "cascade" }),
    score: real("score").notNull().default(0),
    updatedAt: text("updated_at").notNull().default("(datetime('now'))"),
  },
  (table) => [primaryKey({ columns: [table.userId, table.objectiveId] })],
);

export const certificationProgress = sqliteTable(
  "certification_progress",
  {
    id: text("id").primaryKey().notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    certificationSlug: text("certification_slug").notNull(),
    status: text("status").notNull().default("not_started"),
    masteryPct: integer("mastery_pct").notNull().default(0),
    modulesCompleted: integer("modules_completed").notNull().default(0),
    modulesTotal: integer("modules_total").notNull().default(0),
    startedAt: text("started_at"),
    certifiedAt: text("certified_at"),
    updatedAt: text("updated_at").notNull().default("(datetime('now'))"),
  },
  (table) => [
    unique().on(table.userId, table.certificationSlug),
    index("idx_cert_progress_user").on(table.userId),
  ],
);

export const scores = sqliteTable(
  "scores",
  {
    id: text("id").primaryKey().notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    certificationSlug: text("certification_slug").notNull(),
    assessmentId: text("assessment_id").notNull(),
    score: integer("score").notNull(),
    maxScore: integer("max_score").notNull(),
    passed: integer("passed", { mode: "boolean" }).notNull().default(false),
    confidenceWeight: real("confidence_weight").notNull().default(1.0),
    attemptedAt: text("attempted_at").notNull().default("(datetime('now'))"),
  },
  (table) => [index("idx_scores_user").on(table.userId)],
);

export const gamificationStreaks = sqliteTable("gamification_streaks", {
  userId: text("user_id")
    .primaryKey()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastActivityDate: text("last_activity_date"),
  totalXp: integer("total_xp").notNull().default(0),
  updatedAt: text("updated_at").notNull().default("(datetime('now'))"),
});

export const aitutorConversations = sqliteTable("aitutor_conversations", {
  id: text("id").primaryKey().notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  courseId: text("course_id").notNull(),
  activityId: text("activity_id"),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
  updatedAt: text("updated_at").notNull().default("(datetime('now'))"),
});

export const aitutorMessages = sqliteTable(
  "aitutor_messages",
  {
    id: text("id").primaryKey().notNull(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => aitutorConversations.id, { onDelete: "cascade" }),
    role: text("role").notNull(),
    content: text("content").notNull(),
    createdAt: text("created_at").notNull().default("(datetime('now'))"),
  },
  (table) => [index("idx_aitutor_messages_conv").on(table.conversationId)],
);

export const ragEmbeddings = sqliteTable(
  "rag_embeddings",
  {
    id: text("id").primaryKey().notNull(),
    courseId: text("course_id").notNull(),
    sourceType: text("source_type").notNull(),
    content: text("content").notNull(),
    embeddingJson: text("embedding_json"),
    createdAt: text("created_at").notNull().default("(datetime('now'))"),
  },
  (table) => [index("idx_rag_course").on(table.courseId)],
);

export const studyPlans = sqliteTable("study_plans", {
  id: text("id").primaryKey().notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  certificationId: text("certification_id")
    .notNull()
    .references(() => certifications.id),
  planJson: text("plan_json").notNull(),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});

export const tutorUsage = sqliteTable("tutor_usage", {
  id: text("id").primaryKey().notNull(),
  userId: text("user_id").notNull(),
  courseId: integer("course_id").notNull(),
  route: text("route").notNull(),
  promptTokens: integer("prompt_tokens").notNull().default(0),
  completionTokens: integer("completion_tokens").notNull().default(0),
  totalTokens: integer("total_tokens").notNull().default(0),
  provider: text("provider"),
  tier: text("tier"),
  createdAt: text("created_at").notNull().default("(datetime('now'))"),
});

export const quizzes = sqliteTable(
  "quizzes",
  {
    id: text("id").primaryKey().notNull(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    passPct: integer("pass_pct").notNull().default(70),
    xpAward: integer("xp_award").notNull().default(50),
  },
  (table) => [unique().on(table.courseId, table.slug)],
);

export const quizQuestions = sqliteTable(
  "quiz_questions",
  {
    id: text("id").primaryKey().notNull(),
    quizId: text("quiz_id")
      .notNull()
      .references(() => quizzes.id, { onDelete: "cascade" }),
    prompt: text("prompt").notNull(),
    choicesJson: text("choices_json").notNull(),
    correctIndex: integer("correct_index").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("idx_quiz_questions_quiz").on(table.quizId)],
);

export const ctfLabs = sqliteTable(
  "ctf_labs",
  {
    id: text("id").primaryKey().notNull(),
    courseId: text("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    htmlBody: text("html_body").notNull(),
    flagRegex: text("flag_regex").notNull(),
    xpAward: integer("xp_award").notNull().default(100),
  },
  (table) => [unique().on(table.courseId, table.slug)],
);

export const ctfSubmissions = sqliteTable("ctf_submissions", {
  id: text("id").primaryKey().notNull(),
  labId: text("lab_id")
    .notNull()
    .references(() => ctfLabs.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  success: integer("success", { mode: "boolean" }).notNull(),
  attemptedAt: text("attempted_at").notNull().default("(datetime('now'))"),
});

export const platformStats = sqliteTable("platform_stats", {
  key: text("key").primaryKey().notNull(),
  value: integer("value").notNull().default(0),
  updatedAt: text("updated_at").notNull().default("(datetime('now'))"),
});

export const jobLog = sqliteTable(
  "job_log",
  {
    id: text("id").primaryKey().notNull(),
    jobType: text("job_type").notNull(),
    payload: text("payload").notNull(),
    status: text("status").notNull().default("pending"),
    createdAt: text("created_at").notNull().default("(datetime('now'))"),
    completedAt: text("completed_at"),
  },
  (table) => [index("idx_job_log_status").on(table.status)],
);
