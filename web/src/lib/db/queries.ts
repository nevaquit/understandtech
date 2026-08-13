import { and, asc, desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { getEnv } from "@/lib/cloudflare/env";

export interface PlatformStat {
  key: string;
  value: number;
}

const STATS_CACHE_KEY = "platform:stats";
const STATS_CACHE_TTL = 60;

export async function getPlatformStats(): Promise<PlatformStat[]> {
  const env = await getEnv();

  const cached = await env.CACHE.get(STATS_CACHE_KEY, "json");
  if (Array.isArray(cached)) {
    return cached as PlatformStat[];
  }

  const db = await getDb();
  const stats = await db
    .select({ key: schema.platformStats.key, value: schema.platformStats.value })
    .from(schema.platformStats)
    .orderBy(asc(schema.platformStats.key));

  await env.CACHE.put(STATS_CACHE_KEY, JSON.stringify(stats), {
    expirationTtl: STATS_CACHE_TTL,
  });

  return stats;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  const rows = await db
    .select({
      id: schema.users.id,
      email: schema.users.email,
      displayName: schema.users.displayName,
      createdAt: schema.users.createdAt,
    })
    .from(schema.users)
    .where(eq(schema.users.email, email))
    .limit(1);

  return rows[0] ?? null;
}

export async function getCertificationProgress(userId: string) {
  const db = await getDb();
  return db
    .select()
    .from(schema.certificationProgress)
    .where(eq(schema.certificationProgress.userId, userId));
}

export async function getUserScores(
  userId: string,
  options?: { certificationSlug?: string; limit?: number },
) {
  const db = await getDb();
  const limit = Math.min(Math.max(options?.limit ?? 50, 1), 100);
  const slug = options?.certificationSlug;

  const rows = slug
    ? await db
        .select()
        .from(schema.scores)
        .where(
          and(
            eq(schema.scores.userId, userId),
            eq(schema.scores.certificationSlug, slug),
          ),
        )
        .orderBy(desc(schema.scores.attemptedAt))
        .limit(limit)
    : await db
        .select()
        .from(schema.scores)
        .where(eq(schema.scores.userId, userId))
        .orderBy(desc(schema.scores.attemptedAt))
        .limit(limit);

  return rows;
}

export async function getGamificationStreak(userId: string) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.gamificationStreaks)
    .where(eq(schema.gamificationStreaks.userId, userId))
    .limit(1);

  return rows[0] ?? null;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  totalXp: number;
  currentStreak: number;
  rank: number;
}

/** Latest study plan for a user + certification (most recent created_at). */
export async function getLatestStudyPlan(userId: string, certificationId: string) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.studyPlans)
    .where(
      and(
        eq(schema.studyPlans.userId, userId),
        eq(schema.studyPlans.certificationId, certificationId),
      ),
    )
    .orderBy(desc(schema.studyPlans.createdAt))
    .limit(1);

  return rows[0] ?? null;
}

/** Top learners by total XP (display name only — no emails). */
export async function getXpLeaderboard(limit = 10): Promise<LeaderboardEntry[]> {
  const db = await getDb();
  const rows = await db
    .select({
      userId: schema.gamificationStreaks.userId,
      displayName: schema.users.displayName,
      email: schema.users.email,
      totalXp: schema.gamificationStreaks.totalXp,
      currentStreak: schema.gamificationStreaks.currentStreak,
    })
    .from(schema.gamificationStreaks)
    .innerJoin(schema.users, eq(schema.gamificationStreaks.userId, schema.users.id))
    .orderBy(desc(schema.gamificationStreaks.totalXp))
    .limit(Math.min(Math.max(limit, 1), 50));

  return rows.map((row, i) => ({
    userId: row.userId,
    displayName:
      row.displayName?.trim() ||
      row.email.split("@")[0] ||
      "Learner",
    totalXp: row.totalXp,
    currentStreak: row.currentStreak,
    rank: i + 1,
  }));
}
