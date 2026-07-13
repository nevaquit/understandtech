import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";

/** UTC calendar date YYYY-MM-DD */
function utcDate(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

function yesterdayUtc(d = new Date()): string {
  const y = new Date(d);
  y.setUTCDate(y.getUTCDate() - 1);
  return utcDate(y);
}

/**
 * Award XP and bump daily streak. Safe to call on first activity for a user.
 * Returns the updated totals.
 */
export async function awardXpAndStreak(
  userId: string,
  xp: number,
): Promise<{ totalXp: number; currentStreak: number; longestStreak: number }> {
  const db = await getDb();
  const today = utcDate();
  const yesterday = yesterdayUtc();

  const rows = await db
    .select()
    .from(schema.gamificationStreaks)
    .where(eq(schema.gamificationStreaks.userId, userId))
    .limit(1);

  const existing = rows[0];
  if (!existing) {
    await db.insert(schema.gamificationStreaks).values({
      userId,
      totalXp: Math.max(0, xp),
      currentStreak: 1,
      longestStreak: 1,
      lastActivityDate: today,
      updatedAt: new Date().toISOString(),
    });
    return { totalXp: Math.max(0, xp), currentStreak: 1, longestStreak: 1 };
  }

  let currentStreak = existing.currentStreak;
  if (existing.lastActivityDate === today) {
    // Same day — keep streak, still award XP
  } else if (existing.lastActivityDate === yesterday) {
    currentStreak = existing.currentStreak + 1;
  } else {
    currentStreak = 1;
  }
  const longestStreak = Math.max(existing.longestStreak, currentStreak);
  const totalXp = (existing.totalXp ?? 0) + Math.max(0, xp);

  await db
    .update(schema.gamificationStreaks)
    .set({
      totalXp,
      currentStreak,
      longestStreak,
      lastActivityDate: today,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(schema.gamificationStreaks.userId, userId));

  return { totalXp, currentStreak, longestStreak };
}

export const LESSON_COMPLETE_XP = 25;
