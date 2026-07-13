import Link from "next/link";
import { asc } from "drizzle-orm";
import { SiteChrome } from "@/components/SiteChrome";
import { getDb, schema } from "@/lib/db";

export default async function DashboardPage() {
  const db = await getDb();
  const courses = await db
    .select({
      slug: schema.courses.slug,
      title: schema.courses.title,
      summary: schema.courses.summary,
    })
    .from(schema.courses)
    .orderBy(asc(schema.courses.sortOrder));

  return (
    <SiteChrome>
      <main id="main-content" className="ut-section" style={{ paddingTop: "calc(var(--ut-nav-h, 72px) + 2rem)" }}>
        <div className="ut-container">
          <h1 className="ut-h2">Learner Dashboard</h1>
          <p className="ut-body" style={{ color: "var(--ut-text-muted)" }}>
            Your certification tracks — hosted on Cloudflare D1.
          </p>
          <div
            style={{
              display: "grid",
              gap: "1rem",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              marginTop: "1.5rem",
            }}
          >
            {courses.map((course) => (
              <article key={course.slug} className="ut-card" style={{ padding: "1.25rem" }}>
                <h3 className="ut-h4">{course.title}</h3>
                <p className="ut-body">{course.summary}</p>
                <Link href={`/courses/${course.slug}`}>Open course →</Link>
              </article>
            ))}
          </div>
        </div>
      </main>
    </SiteChrome>
  );
}
