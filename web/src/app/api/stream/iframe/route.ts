import { cookies } from "next/headers";
import { and, eq } from "drizzle-orm";
import { getSessionFromCookies } from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";
import { signStreamUrls } from "@/lib/stream/sign";

/**
 * Issue a fresh signed Stream iframe URL for a lesson.
 * Video UID stays server-side; client only sends course/lesson slugs.
 */
export async function POST(request: Request) {
  const session = await getSessionFromCookies(await cookies());
  if (!session) {
    return Response.json({ error: "Sign in required" }, { status: 401 });
  }

  let body: { courseSlug?: string; lessonSlug?: string };
  try {
    body = (await request.json()) as { courseSlug?: string; lessonSlug?: string };
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const courseSlug = body.courseSlug?.trim();
  const lessonSlug = body.lessonSlug?.trim();
  if (!courseSlug || !lessonSlug) {
    return Response.json({ error: "courseSlug and lessonSlug required" }, { status: 400 });
  }

  const db = await getDb();
  const courseRows = await db
    .select()
    .from(schema.courses)
    .where(eq(schema.courses.slug, courseSlug))
    .limit(1);
  const course = courseRows[0];
  if (!course) return Response.json({ error: "Course not found" }, { status: 404 });

  const lessonRows = await db
    .select()
    .from(schema.lessons)
    .where(and(eq(schema.lessons.courseId, course.id), eq(schema.lessons.slug, lessonSlug)))
    .limit(1);
  const lesson = lessonRows[0];
  if (!lesson) return Response.json({ error: "Lesson not found" }, { status: 404 });

  const videoId = lesson.streamVideoId?.trim();
  if (!videoId) {
    return Response.json({ error: "Lesson has no Stream video" }, { status: 404 });
  }

  try {
    const signed = await signStreamUrls(videoId);
    return Response.json({
      iframeSrc: signed.iframeUrl,
      expiresAt: signed.expiresAt,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Stream signing failed";
    const status = message.includes("not configured") || message.includes("PEM") ? 503 : 500;
    return Response.json({ error: message }, { status });
  }
}
