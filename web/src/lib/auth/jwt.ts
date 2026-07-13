import { SignJWT, jwtVerify } from "jose";
import { getEnv } from "@/lib/cloudflare/env";

export interface TutorContext {
  courseid: number;
  activityid: number | null;
  conversation_id: string;
}

export interface TutorJwtClaims {
  sub: string;
  iss: string;
  aud: string;
  tier?: "standard" | "premium";
  context: TutorContext;
}

function secretKey(secret: string) {
  return new TextEncoder().encode(secret);
}

export async function signTutorJwt(
  userId: string,
  context: TutorContext,
  tier: "standard" | "premium" = "standard",
): Promise<string> {
  const env = await getEnv();
  const secret = env.MOODLE_JWT_SECRET;
  if (!secret) throw new Error("MOODLE_JWT_SECRET not configured");

  return new SignJWT({ tier, context })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer("moodle")
    .setAudience("ai-worker")
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(secretKey(secret));
}

export async function verifyTutorJwt(token: string): Promise<TutorJwtClaims> {
  const env = await getEnv();
  const secret = env.MOODLE_JWT_SECRET;
  if (!secret) throw new Error("MOODLE_JWT_SECRET not configured");

  const { payload } = await jwtVerify(token, secretKey(secret), {
    algorithms: ["HS256"],
    issuer: "moodle",
    audience: "ai-worker",
  });

  return payload as unknown as TutorJwtClaims;
}

export async function verifyWebhookHmac(body: string, signature: string): Promise<boolean> {
  const env = await getEnv();
  const secret = env.MOODLE_WEBHOOK_HMAC_SECRET;
  if (!secret) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  const expected = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return expected === signature;
}
