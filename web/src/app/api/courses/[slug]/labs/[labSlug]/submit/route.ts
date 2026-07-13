import { cookies } from "next/headers";
import { and, eq } from "drizzle-orm";
import { newId } from "@/lib/auth/crypto";
import { getSession, sessionCookieName } from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";

type Ctx = { params: Promise<{ slug: string; labSlug: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const { slug, labSlug } = await ctx.params;
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(sessionCookieName())?.value;
  if (!sessionId) {
    return Response.json({ error: "Sign in required" }, { status: 401 });
  }
  const session = await getSession(sessionId);
  if (!session) {
    return Response.json({ error: "Invalid session" }, { status: 401 });
  }

  const { flag } = (await request.json()) as { flag?: string };
  if (!flag?.trim()) {
    return Response.json({ error: "Flag required" }, { status: 400 });
  }

  const db = await getDb();
  const courseRows = await db
    .select()
    .from(schema.courses)
    .where(eq(schema.courses.slug, slug))
    .limit(1);
  const course = courseRows[0];
  if (!course) return Response.json({ error: "Course not found" }, { status: 404 });

  const labRows = await db
    .select()
    .from(schema.ctfLabs)
    .where(and(eq(schema.ctfLabs.courseId, course.id), eq(schema.ctfLabs.slug, labSlug)))
    .limit(1);
  const lab = labRows[0];
  if (!lab) return Response.json({ error: "Lab not found" }, { status: 404 });

  let success = false;
  try {
    const re = new RegExp(lab.flagRegex, "i");
    success = re.test(flag.trim());
  } catch {
    return Response.json({ error: "Invalid lab configuration" }, { status: 500 });
  }

  await db.insert(schema.ctfSubmissions).values({
    id: newId(),
    labId: lab.id,
    userId: session.userId,
    success,
  });

  if (success) {
    const streak = await db
      .select()
      .from(schema.gamificationStreaks)
      .where(eq(schema.gamificationStreaks.userId, session.userId))
      .limit(1);

    if (streak[0]) {
      await db
        .update(schema.gamificationStreaks)
        .set({
          totalXp: (streak[0].totalXp ?? 0) + lab.xpAward,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(schema.gamificationStreaks.userId, session.userId));
    } else {
      await db.insert(schema.gamificationStreaks).values({
        userId: session.userId,
        totalXp: lab.xpAward,
      });
    }
  }

  return Response.json({ success, xp: success ? lab.xpAward : 0 });
}
