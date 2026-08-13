import { cookies } from "next/headers";
import { and, asc, eq } from "drizzle-orm";
import { newId } from "@/lib/auth/crypto";
import { getSession, sessionCookieName } from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";
import { getLatestStudyPlan } from "@/lib/db/queries";
import { buildWeeklyStudyPlan, parseStudyPlanJson } from "@/lib/study-plan";

type Ctx = { params: Promise<{ slug: string }> };

async function requireSession() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(sessionCookieName())?.value;
  if (!sessionId) return null;
  return getSession(sessionId);
}

export async function GET(_request: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const session = await requireSession();
  if (!session) {
    return Response.json({ error: "Sign in required" }, { status: 401 });
  }

  const db = await getDb();
  const courseRows = await db
    .select()
    .from(schema.courses)
    .where(eq(schema.courses.slug, slug))
    .limit(1);
  const course = courseRows[0];
  if (!course) return Response.json({ error: "Course not found" }, { status: 404 });
  if (!course.certificationId) {
    return Response.json({ error: "Course has no certification" }, { status: 400 });
  }

  const row = await getLatestStudyPlan(session.userId, course.certificationId);
  if (!row) {
    return Response.json({ plan: null });
  }

  const plan = parseStudyPlanJson(row.planJson);
  return Response.json({
    id: row.id,
    createdAt: row.createdAt,
    plan,
  });
}

export async function POST(_request: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  const session = await requireSession();
  if (!session) {
    return Response.json({ error: "Sign in required" }, { status: 401 });
  }

  const db = await getDb();
  const courseRows = await db
    .select()
    .from(schema.courses)
    .where(eq(schema.courses.slug, slug))
    .limit(1);
  const course = courseRows[0];
  if (!course) return Response.json({ error: "Course not found" }, { status: 404 });
  if (!course.certificationId) {
    return Response.json({ error: "Course has no certification" }, { status: 400 });
  }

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

  const progress = await db
    .select({ lessonId: schema.lessonProgress.lessonId })
    .from(schema.lessonProgress)
    .where(eq(schema.lessonProgress.userId, session.userId));
  const completedIds = new Set(progress.map((p) => p.lessonId));

  const practiceQuiz = await db
    .select({ id: schema.quizzes.id })
    .from(schema.quizzes)
    .where(and(eq(schema.quizzes.courseId, course.id), eq(schema.quizzes.slug, "practice")))
    .limit(1);

  const plan = buildWeeklyStudyPlan({
    courseSlug: slug,
    courseTitle: course.title,
    lessons,
    completedIds,
    hasPractice: practiceQuiz.length > 0,
  });

  const id = newId();
  await db.insert(schema.studyPlans).values({
    id,
    userId: session.userId,
    certificationId: course.certificationId,
    planJson: JSON.stringify(plan),
  });

  return Response.json({ id, createdAt: new Date().toISOString(), plan });
}
