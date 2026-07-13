import { eq } from "drizzle-orm";
import { hashPassword, newId } from "@/lib/auth/crypto";
import { createSession, sessionCookieHeader } from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";

export async function POST(request: Request) {
  const { email, password, displayName } = (await request.json()) as {
    email?: string;
    password?: string;
    displayName?: string;
  };

  if (!email?.trim() || !password || password.length < 8) {
    return Response.json(
      { error: "Valid email and password (8+ chars) required" },
      { status: 400 },
    );
  }

  const db = await getDb();
  const normalized = email.trim().toLowerCase();
  const existing = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, normalized))
    .limit(1);

  if (existing.length > 0) {
    return Response.json({ error: "Email already registered" }, { status: 409 });
  }

  const userId = newId();
  const passwordHash = await hashPassword(password);

  await db.insert(schema.users).values({
    id: userId,
    email: normalized,
    displayName: displayName?.trim() || null,
    passwordHash,
    tier: "standard",
  });

  await db.insert(schema.gamificationStreaks).values({ userId });

  const sessionId = await createSession({
    userId,
    email: normalized,
    tier: "standard",
  });

  return new Response(JSON.stringify({ ok: true, userId }), {
    status: 201,
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": sessionCookieHeader(sessionId),
    },
  });
}
