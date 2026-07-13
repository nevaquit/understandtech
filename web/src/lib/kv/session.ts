import { getEnv } from "@/lib/cloudflare/env";

const SESSION_PREFIX = "session:";
const DEFAULT_TTL = 60 * 60 * 24 * 7; // 7 days

export interface SessionData {
  userId: string;
  email: string;
  issuedAt: number;
}

export async function getSession(sessionId: string): Promise<SessionData | null> {
  const env = await getEnv();
  return env.SESSIONS.get(`${SESSION_PREFIX}${sessionId}`, "json");
}

export async function setSession(
  sessionId: string,
  data: SessionData,
  ttlSeconds = DEFAULT_TTL,
): Promise<void> {
  const env = await getEnv();
  await env.SESSIONS.put(`${SESSION_PREFIX}${sessionId}`, JSON.stringify(data), {
    expirationTtl: ttlSeconds,
  });
}

export async function deleteSession(sessionId: string): Promise<void> {
  const env = await getEnv();
  await env.SESSIONS.delete(`${SESSION_PREFIX}${sessionId}`);
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const env = await getEnv();
  return env.CACHE.get(key, "json");
}

export async function cachePut(
  key: string,
  value: unknown,
  ttlSeconds: number,
): Promise<void> {
  const env = await getEnv();
  await env.CACHE.put(key, JSON.stringify(value), { expirationTtl: ttlSeconds });
}
