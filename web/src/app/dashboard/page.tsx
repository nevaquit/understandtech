import Link from "next/link";
import { cookies } from "next/headers";
import { asc, eq, inArray } from "drizzle-orm";
import { SiteChrome } from "@/components/SiteChrome";
import { getSessionFromCookies } from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";
import {
  getCertificationProgress,
  getGamificationStreak,
  getUserScores,
  getXpLeaderboard,
} from "@/lib/db/queries";
import { computeExamReadiness } from "@/lib/exam-readiness";

function formatAttemptedAt(iso: string): string {
  const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T") + "Z");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function DashboardPage() {
  const session = await getSessionFromCookies(await cookies());
  const db = await getDb();

  const courses = await db
    .select({
      id: schema.courses.id,
      slug: schema.courses.slug,
      title: schema.courses.title,
      summary: schema.courses.summary,
    })
    .from(schema.courses)
    .orderBy(asc(schema.courses.sortOrder));

  const streak = session ? await getGamificationStreak(session.userId) : null;
  const certProgress = session ? await getCertificationProgress(session.userId) : [];
  const progressBySlug = new Map(certProgress.map((p) => [p.certificationSlug, p]));
  const leaderboard = session ? await getXpLeaderboard(10) : [];
  const allScores = session ? await getUserScores(session.userId, { limit: 100 }) : [];
  const recentScores = allScores.slice(0, 10);
  const courseTitleBySlug = new Map(courses.map((c) => [c.slug, c.title]));

  const bestPctBySlug = new Map<string, number>();
  for (const row of allScores) {
    const pct = row.maxScore > 0 ? Math.round((row.score / row.maxScore) * 100) : 0;
    const prev = bestPctBySlug.get(row.certificationSlug);
    if (prev === undefined || pct > prev) bestPctBySlug.set(row.certificationSlug, pct);
  }

  const lessonCounts = new Map<string, number>();
  if (courses.length > 0) {
    const allLessons = await db
      .select({
        courseId: schema.lessons.courseId,
        id: schema.lessons.id,
      })
      .from(schema.lessons)
      .where(inArray(schema.lessons.courseId, courses.map((c) => c.id)));
    for (const lesson of allLessons) {
      lessonCounts.set(lesson.courseId, (lessonCounts.get(lesson.courseId) ?? 0) + 1);
    }
  }

  const completedByCourse = new Map<string, number>();
  if (session && courses.length > 0) {
    const progress = await db
      .select({ lessonId: schema.lessonProgress.lessonId })
      .from(schema.lessonProgress)
      .where(eq(schema.lessonProgress.userId, session.userId));
    const doneSet = new Set(progress.map((p) => p.lessonId));

    const allLessons = await db
      .select({
        courseId: schema.lessons.courseId,
        id: schema.lessons.id,
      })
      .from(schema.lessons)
      .where(inArray(schema.lessons.courseId, courses.map((c) => c.id)));

    for (const lesson of allLessons) {
      if (!doneSet.has(lesson.id)) continue;
      completedByCourse.set(
        lesson.courseId,
        (completedByCourse.get(lesson.courseId) ?? 0) + 1,
      );
    }
  }

  const displayName = session?.email?.split("@")[0] ?? "Learner";

  const readinessRows = session
    ? courses.map((course) => {
        const total = lessonCounts.get(course.id) ?? 0;
        const done = completedByCourse.get(course.id) ?? 0;
        const cert = progressBySlug.get(course.slug);
        const lessonPct =
          cert?.masteryPct ??
          (total > 0 ? Math.round((done / total) * 100) : 0);
        const bestPractice = bestPctBySlug.get(course.slug) ?? null;
        const readiness = computeExamReadiness({
          lessonPct,
          bestPracticePct: bestPractice,
          certStatus: cert?.status,
        });
        return {
          slug: course.slug,
          title: course.title,
          lessonPct,
          bestPractice,
          done,
          total,
          readiness,
        };
      })
    : [];

  return (
    <SiteChrome>
      <main
        id="main-content"
        className="ut-section"
        style={{ paddingTop: "calc(var(--ut-nav-h, 72px) + 2rem)" }}
      >
        <div className="ut-container">
          <p className="ut-eyebrow">Dashboard</p>
          <h1 className="ut-h2">Welcome back, {displayName}</h1>
          <p className="ut-body" style={{ color: "var(--ut-text-muted)" }}>
            Your certification tracks — progress synced to Cloudflare D1.
          </p>

          {session && (
            <div
              style={{
                display: "grid",
                gap: "1rem",
                gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                marginTop: "1.5rem",
              }}
            >
              <div className="ut-card" style={{ padding: "1.25rem" }}>
                <p className="ut-eyebrow" style={{ margin: 0 }}>
                  Total XP
                </p>
                <p className="ut-h3" style={{ margin: "0.35rem 0 0" }}>
                  {streak?.totalXp ?? 0}
                </p>
              </div>
              <div className="ut-card" style={{ padding: "1.25rem" }}>
                <p className="ut-eyebrow" style={{ margin: 0 }}>
                  Current streak
                </p>
                <p className="ut-h3" style={{ margin: "0.35rem 0 0" }}>
                  {streak?.currentStreak ?? 0} day{(streak?.currentStreak ?? 0) === 1 ? "" : "s"}
                </p>
              </div>
              <div className="ut-card" style={{ padding: "1.25rem" }}>
                <p className="ut-eyebrow" style={{ margin: 0 }}>
                  Best streak
                </p>
                <p className="ut-h3" style={{ margin: "0.35rem 0 0" }}>
                  {streak?.longestStreak ?? 0} day{(streak?.longestStreak ?? 0) === 1 ? "" : "s"}
                </p>
              </div>
            </div>
          )}

          {session && readinessRows.length > 0 && (
            <>
              <h2 className="ut-h3" style={{ marginTop: "2.5rem" }}>
                Exam readiness
              </h2>
              <p className="ut-body" style={{ color: "var(--ut-text-muted)" }}>
                Mastery from lesson progress and practice scores — aim for 80%+
                before exam day.
              </p>
              <div
                style={{
                  display: "grid",
                  gap: "1rem",
                  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                  marginTop: "1rem",
                }}
              >
                {readinessRows.map((row) => {
                  const bandColor =
                    row.readiness.band === "exam_ready" ||
                    row.readiness.band === "nearly_ready"
                      ? "var(--ut-teal, #1A8A7D)"
                      : row.readiness.band === "on_track"
                        ? "var(--ut-gold, #C9A227)"
                        : "var(--ut-text-muted)";
                  return (
                    <article
                      key={row.slug}
                      className="ut-card"
                      style={{ padding: "1.25rem" }}
                    >
                      <p className="ut-eyebrow" style={{ margin: 0 }}>
                        {row.title}
                      </p>
                      <p
                        className="ut-h3"
                        style={{
                          margin: "0.35rem 0 0",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {row.readiness.pct}%
                      </p>
                      <p
                        className="ut-body"
                        style={{ margin: "0.25rem 0 0", color: bandColor }}
                      >
                        {row.readiness.label}
                      </p>
                      <p
                        className="ut-eyebrow"
                        style={{
                          margin: "0.75rem 0 0",
                          color: "var(--ut-text-muted)",
                        }}
                      >
                        Lessons {row.lessonPct}%
                        {row.bestPractice !== null
                          ? ` · Best practice ${row.bestPractice}%`
                          : " · No practice yet"}
                      </p>
                      <div
                        style={{
                          marginTop: "0.75rem",
                          height: "6px",
                          borderRadius: "3px",
                          background: "var(--ut-border, #e5e7eb)",
                          overflow: "hidden",
                        }}
                        role="progressbar"
                        aria-valuenow={row.readiness.pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${row.title} exam readiness`}
                      >
                        <div
                          style={{
                            width: `${row.readiness.pct}%`,
                            height: "100%",
                            background: bandColor,
                          }}
                        />
                      </div>
                      <Link
                        href={
                          row.bestPractice === null
                            ? `/courses/${row.slug}/practice`
                            : `/courses/${row.slug}`
                        }
                        className="btn btn-outline"
                        style={{
                          marginTop: "1rem",
                          display: "inline-block",
                        }}
                      >
                        {row.bestPractice === null
                          ? "Take practice quiz →"
                          : row.readiness.pct >= 80
                            ? "Keep sharpening →"
                            : "Continue studying →"}
                      </Link>
                    </article>
                  );
                })}
              </div>
            </>
          )}

          {session && leaderboard.length > 0 && (
            <>
              <h2 className="ut-h3" style={{ marginTop: "2.5rem" }}>
                Leaderboard
              </h2>
              <p className="ut-body" style={{ color: "var(--ut-text-muted)" }}>
                Top learners by total XP.
              </p>
              <ol
                style={{
                  listStyle: "none",
                  margin: "1rem 0 0",
                  padding: 0,
                  border: "1px solid var(--ut-border, #e5e7eb)",
                  borderRadius: "8px",
                  overflow: "hidden",
                }}
              >
                {leaderboard.map((entry) => {
                  const isYou = entry.userId === session.userId;
                  return (
                    <li
                      key={entry.userId}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "2.5rem 1fr auto auto",
                        gap: "0.75rem",
                        alignItems: "center",
                        padding: "0.75rem 1rem",
                        borderBottom: "1px solid var(--ut-border, #e5e7eb)",
                        background: isYou
                          ? "rgba(26, 138, 125, 0.06)"
                          : "transparent",
                        borderLeft: isYou
                          ? "3px solid var(--ut-teal, #1A8A7D)"
                          : "3px solid transparent",
                      }}
                    >
                      <span
                        className="ut-eyebrow"
                        style={{ margin: 0, fontVariantNumeric: "tabular-nums" }}
                      >
                        #{entry.rank}
                      </span>
                      <span className="ut-body" style={{ margin: 0 }}>
                        {entry.displayName}
                        {isYou ? " (you)" : ""}
                      </span>
                      <span
                        className="ut-body"
                        style={{
                          margin: 0,
                          color: "var(--ut-text-muted)",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {entry.currentStreak}d streak
                      </span>
                      <span
                        className="ut-body"
                        style={{
                          margin: 0,
                          fontWeight: 600,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {entry.totalXp} XP
                      </span>
                    </li>
                  );
                })}
              </ol>
            </>
          )}

          {session && (
            <>
              <h2 className="ut-h3" style={{ marginTop: "2.5rem" }}>
                Practice results
              </h2>
              <p className="ut-body" style={{ color: "var(--ut-text-muted)" }}>
                Recent quiz attempts — keep practicing until you pass consistently.
              </p>
              {recentScores.length === 0 ? (
                <p className="ut-body" style={{ marginTop: "1rem" }}>
                  No practice attempts yet.{" "}
                  {courses[0] ? (
                    <Link href={`/courses/${courses[0].slug}/practice`}>
                      Take a practice quiz →
                    </Link>
                  ) : (
                    "Open a course to start."
                  )}
                </p>
              ) : (
                <ul
                  style={{
                    listStyle: "none",
                    margin: "1rem 0 0",
                    padding: 0,
                    border: "1px solid var(--ut-border, #e5e7eb)",
                    borderRadius: "8px",
                    overflow: "hidden",
                  }}
                >
                  {recentScores.map((row) => {
                    const pct =
                      row.maxScore > 0
                        ? Math.round((row.score / row.maxScore) * 100)
                        : 0;
                    const title =
                      courseTitleBySlug.get(row.certificationSlug) ??
                      row.certificationSlug;
                    return (
                      <li
                        key={row.id}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr auto auto",
                          gap: "0.75rem",
                          alignItems: "center",
                          padding: "0.75rem 1rem",
                          borderBottom: "1px solid var(--ut-border, #e5e7eb)",
                        }}
                      >
                        <div>
                          <p className="ut-body" style={{ margin: 0 }}>
                            <Link href={`/courses/${row.certificationSlug}/practice`}>
                              {title}
                            </Link>
                          </p>
                          <p
                            className="ut-eyebrow"
                            style={{ margin: "0.25rem 0 0", color: "var(--ut-text-muted)" }}
                          >
                            {formatAttemptedAt(row.attemptedAt)}
                          </p>
                        </div>
                        <span
                          className="ut-body"
                          style={{
                            margin: 0,
                            fontWeight: 600,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {row.score}/{row.maxScore} ({pct}%)
                        </span>
                        <span
                          className="ut-eyebrow"
                          style={{
                            margin: 0,
                            color: row.passed
                              ? "var(--ut-teal, #1A8A7D)"
                              : "var(--ut-text-muted)",
                          }}
                        >
                          {row.passed ? "Passed" : "Not yet"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}

          <h2 className="ut-h3" style={{ marginTop: "2.5rem" }}>
            Courses
          </h2>
          {courses.length === 0 ? (
            <p className="ut-body" style={{ marginTop: "1rem", color: "var(--ut-text-muted)" }}>
              Courses are being prepared. Check back shortly, or contact support if this persists.
            </p>
          ) : (
          <div
            style={{
              display: "grid",
              gap: "1rem",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              marginTop: "1rem",
            }}
          >
            {courses.map((course) => {
              const total = lessonCounts.get(course.id) ?? 0;
              const done = completedByCourse.get(course.id) ?? 0;
              const cert = progressBySlug.get(course.slug);
              const pct =
                cert?.masteryPct ??
                (total > 0 ? Math.round((done / total) * 100) : 0);
              const bestPractice = bestPctBySlug.get(course.slug);

              return (
                <article key={course.slug} className="ut-card" style={{ padding: "1.25rem" }}>
                  <h3 className="ut-h4">{course.title}</h3>
                  <p className="ut-body" style={{ color: "var(--ut-text-muted)" }}>
                    {course.summary}
                  </p>
                  {session && (total > 0 || bestPractice !== undefined) && (
                    <p className="ut-body" style={{ marginTop: "0.75rem" }}>
                      {total > 0 ? (
                        <>
                          <strong>{done}</strong> / {total} lessons · {pct}%
                        </>
                      ) : null}
                      {bestPractice !== undefined
                        ? `${total > 0 ? " · " : ""}best practice ${bestPractice}%`
                        : ""}
                    </p>
                  )}
                  <div
                    style={{
                      marginTop: "1rem",
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "0.5rem",
                    }}
                  >
                    <Link
                      href={`/courses/${course.slug}`}
                      className="btn btn-outline"
                      style={{ display: "inline-block" }}
                    >
                      {done > 0 ? "Continue →" : "Open course →"}
                    </Link>
                    {session && (
                      <>
                        <Link
                          href={`/courses/${course.slug}/practice`}
                          className="btn btn-outline"
                          style={{ display: "inline-block" }}
                        >
                          Practice
                        </Link>
                        <Link
                          href={`/courses/${course.slug}/study-plan`}
                          className="btn btn-outline"
                          style={{ display: "inline-block" }}
                        >
                          Study plan
                        </Link>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          )}
        </div>
      </main>
    </SiteChrome>
  );
}
