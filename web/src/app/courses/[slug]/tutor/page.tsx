import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { SiteChrome } from "@/components/SiteChrome";
import { TutorChat } from "@/components/TutorChat";
import { getDb, schema } from "@/lib/db";

type Props = { params: Promise<{ slug: string }> };

const COURSE_NUMERIC: Record<string, number> = {
  sec701: 3,
  net009: 4,
  aplus: 5,
};

export default async function TutorPage({ params }: Props) {
  const { slug } = await params;
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.courses)
    .where(eq(schema.courses.slug, slug))
    .limit(1);
  const course = rows[0];
  if (!course) notFound();

  return (
    <SiteChrome>
      <main
        id="main-content"
        className="ut-section"
        style={{ paddingTop: "calc(var(--ut-nav-h, 72px) + 2rem)" }}
      >
        <div className="ut-container" style={{ maxWidth: "900px" }}>
          <p className="ut-eyebrow">AI Tutor</p>
          <h1 className="ut-h2" style={{ marginBottom: "1.25rem" }}>
            {course.title}
          </h1>
          <TutorChat
            courseSlug={slug}
            courseTitle={course.title}
            courseNumericId={COURSE_NUMERIC[slug] ?? 0}
          />
        </div>
      </main>
    </SiteChrome>
  );
}
