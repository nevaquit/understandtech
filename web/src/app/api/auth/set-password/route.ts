import { eq } from "drizzle-orm";
import { hashPassword } from "@/lib/auth/crypto";
import {
  createSession,
  sessionCookieHeader,
} from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";

/**
 * Set or replace password for an existing account (migrated Moodle users
 * arrive without password_hash). Requires email + new password only when
 * the account has no password yet; otherwise requires the current password
 * via /api/auth/login first — this endpoint only allows empty-hash accounts.
 */
export async function POST(request: Request) {
  const { email, password } = (await request.json()) as {
    email?: string;
    password?: string;
  };

  if (!email?.trim() || !password || password.length < 8) {
    return Response.json(
      { error: "Valid email and password (8+ chars) required" },
      { status: 400 },
    );
  }

  const db = await getDb();
  const normalized = email.trim().toLowerCase();
  const rows = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, normalized))
    .limit(1);

  const user = rows[0];
  if (!user) {
    return Response.json({ error: "Account not found" }, { status: 404 });
  }

  if (user.passwordHash) {
    return Response.json(
      { error: "Password already set — use sign in" },
      { status: 409 },
    );
  }

  const passwordHash = await hashPassword(password);
  await db
    .update(schema.users)
    .set({
      passwordHash,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(schema.users.id, user.id));

  const sessionId = await createSession({
    userId: user.id,
    email: user.email,
    tier: (user.tier as "standard" | "premium") ?? "standard",
  });

  return new Response(JSON.stringify({ ok: true, userId: user.id }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": sessionCookieHeader(sessionId),
    },
  });
}
