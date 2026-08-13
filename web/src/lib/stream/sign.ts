import { createPrivateKey } from "node:crypto";
import { SignJWT } from "jose";
import { getEnv } from "@/lib/cloudflare/env";

/** Platform policy: max Stream playback JWT lifetime. */
export const STREAM_JWT_EXPIRY_SECONDS = 60;

export type StreamSignedUrls = {
  iframeUrl: string;
  manifestUrl: string;
  expiresAt: number;
};

/**
 * Normalise PEM from Wrangler secret / Key Vault (literal \\n → newlines).
 */
export function normaliseStreamPem(pem: string): string {
  const normalised = pem.replace(/\\n/g, "\n").trim();
  if (!normalised.includes("BEGIN")) {
    throw new Error("CF_STREAM_SIGNING_KEY is not a PEM private key");
  }
  return normalised;
}

function assertVideoId(videoId: string): string {
  const id = videoId.trim();
  if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    throw new Error("Invalid Stream video id");
  }
  return id;
}

/**
 * Sign a Cloudflare Stream playback JWT (RS256, ≤60s).
 * Never expose raw Stream video IDs in learner-facing HTML.
 */
export async function signStreamJwt(videoId: string): Promise<{ token: string; expiresAt: number }> {
  const env = await getEnv();
  const pemRaw = env.CF_STREAM_SIGNING_KEY;
  const kid = env.STREAM_SIGNING_KID?.trim();
  if (!pemRaw) throw new Error("CF_STREAM_SIGNING_KEY not configured");
  if (!kid) throw new Error("STREAM_SIGNING_KID not configured");

  const id = assertVideoId(videoId);
  const expiresAt = Math.floor(Date.now() / 1000) + STREAM_JWT_EXPIRY_SECONDS;
  // nodejs_compat: accepts PKCS#8 or PKCS#1 PEM from Stream / Key Vault
  const key = createPrivateKey(normaliseStreamPem(pemRaw));

  const token = await new SignJWT({ kid })
    .setProtectedHeader({ alg: "RS256", kid })
    .setSubject(id)
    .setExpirationTime(expiresAt)
    .sign(key);

  return { token, expiresAt };
}

/**
 * Build signed iframe + HLS manifest URLs for a Stream video UID.
 */
export async function signStreamUrls(videoId: string): Promise<StreamSignedUrls> {
  const env = await getEnv();
  const subdomain = env.STREAM_CUSTOMER_SUBDOMAIN?.trim();
  if (!subdomain || !/^customer-[a-zA-Z0-9]+$/.test(subdomain)) {
    throw new Error("STREAM_CUSTOMER_SUBDOMAIN not configured");
  }

  const { token, expiresAt } = await signStreamJwt(videoId);
  const base = `https://${subdomain}.cloudflarestream.com/${token}`;

  return {
    iframeUrl: `${base}/iframe`,
    manifestUrl: `${base}/manifest/video.m3u8`,
    expiresAt,
  };
}
