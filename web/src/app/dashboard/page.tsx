import Link from "next/link";
import { cookies } from "next/headers";
import { asc, eq, inArray } from "drizzle-orm";
import { SiteChrome } from "@/components/SiteChrome";
import { getSessionFromCookies } from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";
import {
  getCertificationProgress,
  getGamificationStreak,
} from "@/lib/db/queries";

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

          <h2 className="ut-h3" style={{ marginTop: "2.5rem" }}>
            Courses
          </h2>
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

              return (
                <article key={course.slug} className="ut-card" style={{ padding: "1.25rem" }}>
                  <h3 className="ut-h4">{course.title}</h3>
                  <p className="ut-body" style={{ color: "var(--ut-text-muted)" }}>
                    {course.summary}
                  </p>
                  {session && total > 0 && (
                    <p className="ut-body" style={{ marginTop: "0.75rem" }}>
                      <strong>{done}</strong> / {total} lessons · {pct}%
                    </p>
                  )}
                  <Link
                    href={`/courses/${course.slug}`}
                    className="btn btn-outline"
                    style={{ marginTop: "1rem", display: "inline-block" }}
                  >
                    {done > 0 ? "Continue →" : "Open course →"}
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </main>
    </SiteChrome>
  );
}
