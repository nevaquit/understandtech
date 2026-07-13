import { cookies } from "next/headers";
import { and, eq } from "drizzle-orm";
import { newId } from "@/lib/auth/crypto";
import { getSessionFromCookies } from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";
import { LESSON_COMPLETE_XP, awardXpAndStreak } from "@/lib/gamification";

type Ctx = { params: Promise<{ slug: string; lessonSlug: string }> };

export async function POST(_request: Request, ctx: Ctx) {
  const { slug, lessonSlug } = await ctx.params;
  const session = await getSessionFromCookies(await cookies());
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

  const lessonRows = await db
    .select()
    .from(schema.lessons)
    .where(
      and(eq(schema.lessons.courseId, course.id), eq(schema.lessons.slug, lessonSlug)),
    )
    .limit(1);
  const lesson = lessonRows[0];
  if (!lesson) return Response.json({ error: "Lesson not found" }, { status: 404 });

  const already = await db
    .select()
    .from(schema.lessonProgress)
    .where(
      and(
        eq(schema.lessonProgress.userId, session.userId),
        eq(schema.lessonProgress.lessonId, lesson.id),
      ),
    )
    .limit(1);

  let xpAwarded = 0;
  let gamification: Awaited<ReturnType<typeof awardXpAndStreak>> | null = null;

  if (already.length === 0) {
    await db.insert(schema.lessonProgress).values({
      userId: session.userId,
      lessonId: lesson.id,
    });
    gamification = await awardXpAndStreak(session.userId, LESSON_COMPLETE_XP);
    xpAwarded = LESSON_COMPLETE_XP;
  }

  const allLessons = await db
    .select({ id: schema.lessons.id })
    .from(schema.lessons)
    .where(eq(schema.lessons.courseId, course.id));
  const done = await db
    .select({ lessonId: schema.lessonProgress.lessonId })
    .from(schema.lessonProgress)
    .where(eq(schema.lessonProgress.userId, session.userId));
  const doneSet = new Set(done.map((d) => d.lessonId));
  const completed = allLessons.filter((l) => doneSet.has(l.id)).length;
  const total = allLessons.length;
  const masteryPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const existing = await db
    .select()
    .from(schema.certificationProgress)
    .where(
      and(
        eq(schema.certificationProgress.userId, session.userId),
        eq(schema.certificationProgress.certificationSlug, slug),
      ),
    )
    .limit(1);

  if (existing[0]) {
    await db
      .update(schema.certificationProgress)
      .set({
        modulesCompleted: completed,
        modulesTotal: total,
        masteryPct,
        status: masteryPct >= 100 ? "ready" : "in_progress",
        updatedAt: new Date().toISOString(),
        startedAt: existing[0].startedAt ?? new Date().toISOString(),
      })
      .where(eq(schema.certificationProgress.id, existing[0].id));
  } else {
    await db.insert(schema.certificationProgress).values({
      id: newId(),
      userId: session.userId,
      certificationSlug: slug,
      status: masteryPct >= 100 ? "ready" : "in_progress",
      masteryPct,
      modulesCompleted: completed,
      modulesTotal: total,
      startedAt: new Date().toISOString(),
    });
  }

  return Response.json({
    ok: true,
    completed,
    total,
    masteryPct,
    xpAwarded,
    totalXp: gamification?.totalXp,
    currentStreak: gamification?.currentStreak,
  });
}
