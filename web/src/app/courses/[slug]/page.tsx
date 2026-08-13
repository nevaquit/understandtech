import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { and, asc, eq } from "drizzle-orm";
import { SiteChrome } from "@/components/SiteChrome";
import { getSessionFromCookies } from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";

type Props = { params: Promise<{ slug: string }> };

export default async function CoursePage({ params }: Props) {
  const { slug } = await params;
  const db = await getDb();
  const session = await getSessionFromCookies(await cookies());

  const courseRows = await db
    .select()
    .from(schema.courses)
    .where(eq(schema.courses.slug, slug))
    .limit(1);

  const course = courseRows[0];
  if (!course) notFound();

  const lessons = await db
    .select({
      id: schema.lessons.id,
      slug: schema.lessons.slug,
      title: schema.lessons.title,
      sortOrder: schema.lessons.sortOrder,
    })
    .from(schema.lessons)
    .where(eq(schema.lessons.courseId, course.id))
    .orderBy(asc(schema.lessons.sortOrder));

  const labs = await db
    .select({
      slug: schema.ctfLabs.slug,
      title: schema.ctfLabs.title,
      xpAward: schema.ctfLabs.xpAward,
    })
    .from(schema.ctfLabs)
    .where(eq(schema.ctfLabs.courseId, course.id));

  const practiceQuiz = await db
    .select({
      title: schema.quizzes.title,
      xpAward: schema.quizzes.xpAward,
      passPct: schema.quizzes.passPct,
    })
    .from(schema.quizzes)
    .where(and(eq(schema.quizzes.courseId, course.id), eq(schema.quizzes.slug, "practice")))
    .limit(1);

  const completedIds = new Set<string>();
  let masteryPct = 0;
  if (session) {
    const progress = await db
      .select({ lessonId: schema.lessonProgress.lessonId })
      .from(schema.lessonProgress)
      .where(eq(schema.lessonProgress.userId, session.userId));
    for (const row of progress) completedIds.add(row.lessonId);

    const cert = await db
      .select()
      .from(schema.certificationProgress)
      .where(
        and(
          eq(schema.certificationProgress.userId, session.userId),
          eq(schema.certificationProgress.certificationSlug, slug),
        ),
      )
      .limit(1);
    masteryPct = cert[0]?.masteryPct ?? 0;
  }

  const completedCount = lessons.filter((l) => completedIds.has(l.id)).length;

  return (
    <SiteChrome>
      <main
        id="main-content"
        className="ut-section"
        style={{ paddingTop: "calc(var(--ut-nav-h, 72px) + 2rem)" }}
      >
        <div className="ut-container">
          <p className="ut-eyebrow">Course</p>
          <h1 className="ut-h2">{course.title}</h1>
          <p className="ut-body" style={{ color: "var(--ut-text-muted)", maxWidth: "68ch" }}>
            {course.summary}
          </p>

          {session && lessons.length > 0 && (
            <p className="ut-body" style={{ marginTop: "1rem" }}>
              Progress: <strong>{completedCount}</strong> / {lessons.length} lessons
              {masteryPct > 0 ? ` · ${masteryPct}% mastery` : ""}
            </p>
          )}

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", margin: "1.5rem 0" }}>
            <Link href={`/courses/${slug}/tutor`} className="btn btn-primary">
              Open AI Tutor
            </Link>
            {session && (
              <Link href={`/courses/${slug}/study-plan`} className="btn btn-outline">
                Study plan
              </Link>
            )}
            {practiceQuiz[0] && (
              <Link href={`/courses/${slug}/practice`} className="btn btn-outline">
                Practice quiz
              </Link>
            )}
            <Link href="/dashboard" className="btn btn-outline">
              ← Dashboard
            </Link>
          </div>

          {practiceQuiz[0] && (
            <div className="ut-card" style={{ padding: "1.25rem", marginBottom: "0.5rem" }}>
              <h2 className="ut-h4" style={{ margin: 0 }}>
                {practiceQuiz[0].title}
              </h2>
              <p className="ut-body" style={{ margin: "0.5rem 0 0", color: "var(--ut-text-muted)" }}>
                Quick MCQ check from the GIFT bank — pass at {practiceQuiz[0].passPct}% for up to +
                {practiceQuiz[0].xpAward} XP.
              </p>
              <Link
                href={`/courses/${slug}/practice`}
                className="btn btn-primary"
                style={{ marginTop: "1rem", display: "inline-block" }}
              >
                Start practice quiz →
              </Link>
            </div>
          )}

          <h2 className="ut-h3" style={{ marginTop: "2rem" }}>
            Lessons ({lessons.length})
          </h2>
          {lessons.length === 0 ? (
            <p className="ut-body" style={{ color: "var(--ut-text-muted)" }}>
              Lessons are being seeded into D1. Refresh shortly after content import.
            </p>
          ) : (
            <ol style={{ listStyle: "none", padding: 0, marginTop: "1rem" }}>
              {lessons.map((lesson, i) => {
                const done = completedIds.has(lesson.id);
                return (
                  <li key={lesson.slug} style={{ marginBottom: "0.75rem" }}>
                    <Link
                      href={`/courses/${slug}/lessons/${lesson.slug}`}
                      className="ut-card"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.75rem",
                        padding: "1rem 1.25rem",
                        textDecoration: "none",
                        color: "inherit",
                      }}
                    >
                      <span style={{ color: "var(--ut-text-muted)" }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <strong style={{ flex: 1 }}>{lesson.title}</strong>
                      {done && (
                        <span style={{ color: "var(--ut-teal-on-light)", fontSize: "0.85rem" }}>
                          ✓ Done
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}

          {labs.length > 0 && (
            <>
              <h2 className="ut-h3" style={{ marginTop: "2.5rem" }}>
                Hands-on Labs
              </h2>
              <ul style={{ listStyle: "none", padding: 0, marginTop: "1rem" }}>
                {labs.map((lab) => (
                  <li key={lab.slug} style={{ marginBottom: "0.75rem" }}>
                    <Link
                      href={`/courses/${slug}/labs/${lab.slug}`}
                      className="ut-card"
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "1rem 1.25rem",
                        textDecoration: "none",
                        color: "inherit",
                      }}
                    >
                      <strong>{lab.title}</strong>
                      <span style={{ color: "var(--ut-ocw-red)" }}>+{lab.xpAward} XP</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </main>
    </SiteChrome>
  );
}
