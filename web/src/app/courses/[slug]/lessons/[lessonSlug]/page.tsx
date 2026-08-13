import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { and, eq } from "drizzle-orm";
import { CompleteLessonButton } from "@/components/CompleteLessonButton";
import { LessonHtmlPager } from "@/components/LessonHtmlPager";
import { SiteChrome } from "@/components/SiteChrome";
import { StreamPlayer } from "@/components/StreamPlayer";
import { getSessionFromCookies } from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";
import { signStreamUrls } from "@/lib/stream/sign";

type Props = { params: Promise<{ slug: string; lessonSlug: string }> };

export default async function LessonPage({ params }: Props) {
  const { slug, lessonSlug } = await params;
  const db = await getDb();
  const session = await getSessionFromCookies(await cookies());

  const courseRows = await db
    .select()
    .from(schema.courses)
    .where(eq(schema.courses.slug, slug))
    .limit(1);
  const course = courseRows[0];
  if (!course) notFound();

  const lessonRows = await db
    .select()
    .from(schema.lessons)
    .where(and(eq(schema.lessons.courseId, course.id), eq(schema.lessons.slug, lessonSlug)))
    .limit(1);
  const lesson = lessonRows[0];
  if (!lesson) notFound();

  let completed = false;
  if (session) {
    const rows = await db
      .select()
      .from(schema.lessonProgress)
      .where(
        and(
          eq(schema.lessonProgress.userId, session.userId),
          eq(schema.lessonProgress.lessonId, lesson.id),
        ),
      )
      .limit(1);
    completed = rows.length > 0;
  }

  let streamIframeSrc: string | null = null;
  if (session && lesson.streamVideoId?.trim()) {
    try {
      const signed = await signStreamUrls(lesson.streamVideoId.trim());
      streamIframeSrc = signed.iframeUrl;
    } catch {
      streamIframeSrc = null;
    }
  }

  return (
    <SiteChrome>
      <main
        id="main-content"
        className="ut-section"
        style={{ paddingTop: "calc(var(--ut-nav-h, 72px) + 2rem)" }}
      >
        <div className="ut-container" style={{ maxWidth: "820px" }}>
          <p className="ut-eyebrow">{course.title}</p>
          <h1 className="ut-h2">{lesson.title}</h1>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", margin: "1rem 0 1.5rem" }}>
            <Link href={`/courses/${slug}`} className="btn btn-outline">
              ← Course
            </Link>
            <Link href={`/courses/${slug}/tutor`} className="btn btn-primary">
              Ask AI Tutor
            </Link>
          </div>
          {streamIframeSrc ? (
            <StreamPlayer
              courseSlug={slug}
              lessonSlug={lessonSlug}
              initialIframeSrc={streamIframeSrc}
            />
          ) : null}
          <LessonHtmlPager
            html={lesson.htmlBody}
            footer={
              <CompleteLessonButton
                courseSlug={slug}
                lessonSlug={lessonSlug}
                initiallyComplete={completed}
              />
            }
          />
        </div>
      </main>
    </SiteChrome>
  );
}
