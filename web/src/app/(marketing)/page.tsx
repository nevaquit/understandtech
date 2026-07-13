import type { Metadata } from "next";
import { count } from "drizzle-orm";
import { html as rawHtml } from "@/content/marketing/home";
import { MarketingHtml } from "@/components/MarketingHtml";
import { getDb, schema } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "UnderstandTech — Master Technology. Earn Credentials. Advance Your Career.",
  description:
    "UnderstandTech — The AI-powered certification platform that turns complex technology into mastery. Adaptive AI tutoring, gamified learning, and industry-recognized credentials.",
};

async function liveStats(): Promise<{
  active_learners: number;
  cert_pass_rate: number;
  course_modules: number;
  average_rating: number;
}> {
  try {
    const db = await getDb();
    const [usersRow] = await db.select({ n: count() }).from(schema.users);
    const [lessonsRow] = await db.select({ n: count() }).from(schema.lessons);
    const users = usersRow?.n ?? 0;
    const lessons = lessonsRow?.n ?? 0;
    return {
      // Prefer live counts; keep marketing floors until the first real users/lessons exist
      active_learners: users > 0 ? users : 12000,
      cert_pass_rate: 94,
      course_modules: lessons > 0 ? lessons : 320,
      average_rating: 4.9,
    };
  } catch {
    return {
      active_learners: 12000,
      cert_pass_rate: 94,
      course_modules: 320,
      average_rating: 4.9,
    };
  }
}

function applyStats(
  html: string,
  stats: {
    active_learners: number;
    cert_pass_rate: number;
    course_modules: number;
    average_rating: number;
  },
): string {
  return html
    .replace(/data-target="12000"/, `data-target="${stats.active_learners}"`)
    .replace(/data-target="94"/, `data-target="${stats.cert_pass_rate}"`)
    .replace(/data-target="320"/, `data-target="${stats.course_modules}"`)
    .replace(/data-target="4\.9"/, `data-target="${stats.average_rating}"`);
}

export default async function HomePage() {
  const stats = await liveStats();
  const html = applyStats(rawHtml, stats);

  return (
    <>
      <link rel="stylesheet" href="/css/pages/home.css" />
      <MarketingHtml html={html} />
    </>
  );
}
