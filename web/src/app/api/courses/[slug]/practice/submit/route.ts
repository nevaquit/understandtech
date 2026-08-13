import { cookies } from "next/headers";
import { and, asc, eq } from "drizzle-orm";
import { newId } from "@/lib/auth/crypto";
import { getSession, sessionCookieName } from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";
import { awardXpAndStreak } from "@/lib/gamification";

type Ctx = { params: Promise<{ slug: string }> };

type AnswerMap = Record<string, number>;

export async function POST(request: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(sessionCookieName())?.value;
  if (!sessionId) {
    return Response.json({ error: "Sign in required" }, { status: 401 });
  }
  const session = await getSession(sessionId);
  if (!session) {
    return Response.json({ error: "Invalid session" }, { status: 401 });
  }

  const body = (await request.json()) as { answers?: AnswerMap };
  if (!body.answers || typeof body.answers !== "object") {
    return Response.json({ error: "Answers required" }, { status: 400 });
  }

  const db = await getDb();
  const courseRows = await db
    .select()
    .from(schema.courses)
    .where(eq(schema.courses.slug, slug))
    .limit(1);
  const course = courseRows[0];
  if (!course) return Response.json({ error: "Course not found" }, { status: 404 });

  const quizRows = await db
    .select()
    .from(schema.quizzes)
    .where(and(eq(schema.quizzes.courseId, course.id), eq(schema.quizzes.slug, "practice")))
    .limit(1);
  const quiz = quizRows[0];
  if (!quiz) return Response.json({ error: "Practice quiz not found" }, { status: 404 });

  const questions = await db
    .select()
    .from(schema.quizQuestions)
    .where(eq(schema.quizQuestions.quizId, quiz.id))
    .orderBy(asc(schema.quizQuestions.sortOrder));

  if (questions.length === 0) {
    return Response.json({ error: "Quiz has no questions" }, { status: 404 });
  }

  let correct = 0;
  const results: { questionId: string; correct: boolean; correctIndex: number }[] = [];
  for (const q of questions) {
    const chosen = body.answers[q.id];
    const ok = typeof chosen === "number" && chosen === q.correctIndex;
    if (ok) correct += 1;
    results.push({ questionId: q.id, correct: ok, correctIndex: q.correctIndex });
  }

  const maxScore = questions.length;
  const scorePct = Math.round((correct / maxScore) * 100);
  const passed = scorePct >= quiz.passPct;
  const xp = passed ? quiz.xpAward : Math.round((quiz.xpAward * correct) / maxScore);

  await db.insert(schema.scores).values({
    id: newId(),
    userId: session.userId,
    certificationSlug: slug,
    assessmentId: quiz.id,
    score: correct,
    maxScore,
    passed,
    confidenceWeight: 1,
  });

  let gamification: Awaited<ReturnType<typeof awardXpAndStreak>> | null = null;
  if (xp > 0) {
    gamification = await awardXpAndStreak(session.userId, xp);
  }

  return Response.json({
    score: correct,
    maxScore,
    scorePct,
    passed,
    passPct: quiz.passPct,
    xp,
    totalXp: gamification?.totalXp,
    currentStreak: gamification?.currentStreak,
    results,
  });
}
