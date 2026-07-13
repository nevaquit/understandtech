import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { SiteChrome } from "@/components/SiteChrome";
import { getDb, schema } from "@/lib/db";

type Props = { params: Promise<{ slug: string }> };

export default async function CoursePage({ params }: Props) {
  const { slug } = await params;
  const db = await getDb();

  const courseRows = await db
    .select()
    .from(schema.courses)
    .where(eq(schema.courses.slug, slug))
    .limit(1);

  const course = courseRows[0];
  if (!course) notFound();

  const lessons = await db
    .select({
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

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", margin: "1.5rem 0" }}>
            <Link href={`/courses/${slug}/tutor`} className="btn btn-primary">
              Open AI Tutor
            </Link>
            <Link href="/dashboard" className="btn btn-outline">
              ← Dashboard
            </Link>
          </div>

          <h2 className="ut-h3" style={{ marginTop: "2rem" }}>
            Lessons ({lessons.length})
          </h2>
          {lessons.length === 0 ? (
            <p className="ut-body" style={{ color: "var(--ut-text-muted)" }}>
              Lessons are being seeded into D1. Refresh shortly after content import.
            </p>
          ) : (
            <ol style={{ listStyle: "none", padding: 0, marginTop: "1rem" }}>
              {lessons.map((lesson, i) => (
                <li key={lesson.slug} style={{ marginBottom: "0.75rem" }}>
                  <Link
                    href={`/courses/${slug}/lessons/${lesson.slug}`}
                    className="ut-card"
                    style={{
                      display: "block",
                      padding: "1rem 1.25rem",
                      textDecoration: "none",
                      color: "inherit",
                    }}
                  >
                    <span style={{ color: "var(--ut-text-muted)", marginRight: "0.75rem" }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <strong>{lesson.title}</strong>
                  </Link>
                </li>
              ))}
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
