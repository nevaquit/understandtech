import { getEnv } from "@/lib/cloudflare/env";
import { newId } from "./crypto";

const SESSION_COOKIE = "ut_session";
const SESSION_TTL = 60 * 60 * 24 * 7;

export interface SessionUser {
  userId: string;
  email: string;
  tier: "standard" | "premium";
}

export function sessionCookieName(): string {
  return SESSION_COOKIE;
}

export async function createSession(user: SessionUser): Promise<string> {
  const env = await getEnv();
  const sessionId = newId();
  await env.SESSIONS.put(`session:${sessionId}`, JSON.stringify(user), {
    expirationTtl: SESSION_TTL,
  });
  return sessionId;
}

export async function getSession(sessionId: string): Promise<SessionUser | null> {
  const env = await getEnv();
  return env.SESSIONS.get(`session:${sessionId}`, "json");
}

export async function destroySession(sessionId: string): Promise<void> {
  const env = await getEnv();
  await env.SESSIONS.delete(`session:${sessionId}`);
}

export function sessionCookieHeader(sessionId: string): string {
  return `${SESSION_COOKIE}=${sessionId}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_TTL}`;
}

export function clearSessionCookieHeader(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

export async function getSessionFromCookies(
  cookieStore: { get: (name: string) => { value: string } | undefined },
): Promise<SessionUser | null> {
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  if (!sessionId) return null;
  return getSession(sessionId);
}
