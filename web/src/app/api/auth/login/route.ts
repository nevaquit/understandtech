import { eq } from "drizzle-orm";
import { verifyPassword } from "@/lib/auth/crypto";
import {
  clearSessionCookieHeader,
  createSession,
  sessionCookieHeader,
} from "@/lib/auth/session";
import { getDb, schema } from "@/lib/db";

export async function POST(request: Request) {
  const { email, password } = (await request.json()) as {
    email?: string;
    password?: string;
  };

  if (!email?.trim() || !password) {
    return Response.json({ error: "Email and password required" }, { status: 400 });
  }

  const db = await getDb();
  const normalized = email.trim().toLowerCase();
  const rows = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.email, normalized))
    .limit(1);

  const user = rows[0];
  if (!user?.passwordHash || !(await verifyPassword(password, user.passwordHash))) {
    return Response.json({ error: "Invalid credentials" }, { status: 401 });
  }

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

export async function DELETE() {
  return new Response(JSON.stringify({ ok: true }), {
    headers: {
      "Content-Type": "application/json",
      "Set-Cookie": clearSessionCookieHeader(),
    },
  });
}
