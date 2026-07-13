import { and, asc, eq } from "drizzle-orm";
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

export async function getUserScores(userId: string, certificationSlug?: string) {
  const db = await getDb();
  if (certificationSlug) {
    return db
      .select()
      .from(schema.scores)
      .where(
        and(
          eq(schema.scores.userId, userId),
          eq(schema.scores.certificationSlug, certificationSlug),
        ),
      );
  }
  return db.select().from(schema.scores).where(eq(schema.scores.userId, userId));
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
