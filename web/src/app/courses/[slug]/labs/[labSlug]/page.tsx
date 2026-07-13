import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { LabSubmitForm } from "@/components/LabSubmitForm";
import { SiteChrome } from "@/components/SiteChrome";
import { getDb, schema } from "@/lib/db";

type Props = { params: Promise<{ slug: string; labSlug: string }> };

export default async function LabPage({ params }: Props) {
  const { slug, labSlug } = await params;
  const db = await getDb();

  const courseRows = await db
    .select()
    .from(schema.courses)
    .where(eq(schema.courses.slug, slug))
    .limit(1);
  const course = courseRows[0];
  if (!course) notFound();

  const labRows = await db
    .select()
    .from(schema.ctfLabs)
    .where(and(eq(schema.ctfLabs.courseId, course.id), eq(schema.ctfLabs.slug, labSlug)))
    .limit(1);
  const lab = labRows[0];
  if (!lab) notFound();

  return (
    <SiteChrome>
      <main
        id="main-content"
        className="ut-section"
        style={{ paddingTop: "calc(var(--ut-nav-h, 72px) + 2rem)" }}
      >
        <div className="ut-container" style={{ maxWidth: "820px" }}>
          <p className="ut-eyebrow">
            Lab · +{lab.xpAward} XP
          </p>
          <h1 className="ut-h2">{lab.title}</h1>
          <article
            className="ut-card"
            style={{ padding: "1.5rem", marginTop: "1rem", lineHeight: 1.75 }}
            dangerouslySetInnerHTML={{ __html: lab.htmlBody }}
          />
          <LabSubmitForm courseSlug={slug} labSlug={labSlug} />
        </div>
      </main>
    </SiteChrome>
  );
}
