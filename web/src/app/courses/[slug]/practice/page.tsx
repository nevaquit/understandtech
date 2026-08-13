import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { SiteChrome } from "@/components/SiteChrome";
import { PracticeQuizForm } from "@/components/PracticeQuizForm";
import { getDb, schema } from "@/lib/db";

type Props = { params: Promise<{ slug: string }> };

export default async function PracticeQuizPage({ params }: Props) {
  const { slug } = await params;
  const db = await getDb();

  const courseRows = await db
    .select()
    .from(schema.courses)
    .where(eq(schema.courses.slug, slug))
    .limit(1);
  const course = courseRows[0];
  if (!course) notFound();

  const quizRows = await db
    .select()
    .from(schema.quizzes)
    .where(and(eq(schema.quizzes.courseId, course.id), eq(schema.quizzes.slug, "practice")))
    .limit(1);
  const quiz = quizRows[0];
  if (!quiz) notFound();

  const rows = await db
    .select({
      id: schema.quizQuestions.id,
      prompt: schema.quizQuestions.prompt,
      choicesJson: schema.quizQuestions.choicesJson,
    })
    .from(schema.quizQuestions)
    .where(eq(schema.quizQuestions.quizId, quiz.id))
    .orderBy(asc(schema.quizQuestions.sortOrder));

  const questions = rows.map((r) => ({
    id: r.id,
    prompt: r.prompt,
    choices: JSON.parse(r.choicesJson) as string[],
  }));

  return (
    <SiteChrome>
      <main
        id="main-content"
        className="ut-section"
        style={{ paddingTop: "calc(var(--ut-nav-h, 72px) + 2rem)" }}
      >
        <div className="ut-container" style={{ maxWidth: "48rem" }}>
          <p className="ut-eyebrow">Practice quiz</p>
          <h1 className="ut-h2">{quiz.title}</h1>
          <p className="ut-body" style={{ color: "var(--ut-text-muted)" }}>
            {questions.length} questions · pass at {quiz.passPct}% · up to +{quiz.xpAward} XP.
            Correct answers are revealed after you submit.
          </p>
          <p style={{ marginTop: "0.75rem" }}>
            <Link href={`/courses/${slug}`}>← {course.title}</Link>
          </p>

          {questions.length === 0 ? (
            <p className="ut-body" style={{ marginTop: "1.5rem", color: "var(--ut-text-muted)" }}>
              Questions are being seeded. Refresh shortly.
            </p>
          ) : (
            <PracticeQuizForm courseSlug={slug} questions={questions} />
          )}
        </div>
      </main>
    </SiteChrome>
  );
}
