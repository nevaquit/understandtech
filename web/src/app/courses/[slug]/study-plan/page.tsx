import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { SiteChrome } from "@/components/SiteChrome";
import { StudyPlanActions } from "@/components/StudyPlanActions";
import { getSessionFromCookies } from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";
import { getLatestStudyPlan } from "@/lib/db/queries";
import { parseStudyPlanJson, type StudyPlanPayload } from "@/lib/study-plan";

type Props = { params: Promise<{ slug: string }> };

function formatCreatedAt(iso: string): string {
  const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T") + "Z");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function PlanView({ plan }: { plan: StudyPlanPayload }) {
  return (
    <div style={{ marginTop: "2rem" }}>
      <p className="ut-body" style={{ color: "var(--ut-text-muted)" }}>
        {plan.lessonsRemaining} lesson
        {plan.lessonsRemaining === 1 ? "" : "s"} remaining when this plan was
        built.
      </p>
      {plan.weeks.map((week) => (
        <section key={week.week} style={{ marginTop: "2rem" }}>
          <h2 className="ut-h3" style={{ margin: 0 }}>
            {week.label}
          </h2>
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
            {week.days.map((day) => (
              <li
                key={day.date}
                style={{
                  padding: "1rem 1.25rem",
                  borderBottom: "1px solid var(--ut-border, #e5e7eb)",
                }}
              >
                <p className="ut-eyebrow" style={{ margin: 0 }}>
                  {day.dayLabel} · {day.date}
                </p>
                {day.items.length === 0 ? (
                  <p
                    className="ut-body"
                    style={{ margin: "0.35rem 0 0", color: "var(--ut-text-muted)" }}
                  >
                    Rest / catch-up
                  </p>
                ) : (
                  <ul style={{ margin: "0.5rem 0 0", paddingLeft: "1.1rem" }}>
                    {day.items.map((item) => (
                      <li key={`${item.type}-${item.slug}`} style={{ marginBottom: "0.35rem" }}>
                        <Link href={item.href}>{item.title}</Link>
                        <span
                          className="ut-eyebrow"
                          style={{
                            marginLeft: "0.5rem",
                            color: "var(--ut-text-muted)",
                          }}
                        >
                          {item.type === "practice" ? "Quiz" : "Lesson"} · ~
                          {item.minutes} min
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

export default async function StudyPlanPage({ params }: Props) {
  const { slug } = await params;
  const session = await getSessionFromCookies(await cookies());
  if (!session) {
    redirect(`/login?next=/courses/${slug}/study-plan`);
  }

  const db = await getDb();
  const courseRows = await db
    .select()
    .from(schema.courses)
    .where(eq(schema.courses.slug, slug))
    .limit(1);
  const course = courseRows[0];
  if (!course) notFound();
  if (!course.certificationId) notFound();

  const row = await getLatestStudyPlan(session.userId, course.certificationId);
  const plan = row ? parseStudyPlanJson(row.planJson) : null;

  return (
    <SiteChrome>
      <main
        id="main-content"
        className="ut-section"
        style={{ paddingTop: "calc(var(--ut-nav-h, 72px) + 2rem)" }}
      >
        <div className="ut-container" style={{ maxWidth: "42rem" }}>
          <p className="ut-eyebrow">Study plan</p>
          <h1 className="ut-h2">{course.title}</h1>
          <p className="ut-body" style={{ color: "var(--ut-text-muted)" }}>
            A weekday schedule from your remaining lessons — regenerate anytime
            after you complete more content.
          </p>
          <p style={{ marginTop: "0.75rem" }}>
            <Link href={`/courses/${slug}`}>← {course.title}</Link>
          </p>

          <StudyPlanActions courseSlug={slug} hasPlan={Boolean(plan)} />

          {row && plan ? (
            <>
              <p
                className="ut-eyebrow"
                style={{ marginTop: "1.5rem", color: "var(--ut-text-muted)" }}
              >
                Generated {formatCreatedAt(row.createdAt)}
              </p>
              <PlanView plan={plan} />
            </>
          ) : (
            <p className="ut-body" style={{ marginTop: "1.5rem" }}>
              No plan yet. Generate one to get a weekly lesson path for this
              course.
            </p>
          )}
        </div>
      </main>
    </SiteChrome>
  );
}
