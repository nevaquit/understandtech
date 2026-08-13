/// <reference types="@cloudflare/workers-types" />

declare global {
  interface CloudflareEnv {
    DB: D1Database;
    CACHE: KVNamespace;
    SESSIONS: KVNamespace;
    ASSETS_BUCKET: R2Bucket;
    JOBS: Queue<import("@/lib/queue/types").JobMessage>;
    ASSETS: Fetcher;
    APP_ENV: string;
    MOODLE_JWT_SECRET: string;
    MOODLE_WEBHOOK_HMAC_SECRET: string;
    /** Stream signing PEM from Key Vault `cf-stream-signing-key` (Wrangler secret). */
    CF_STREAM_SIGNING_KEY: string;
    /** Key ID from Cloudflare Stream → Settings → Signing keys. */
    STREAM_SIGNING_KID: string;
    /** e.g. customer-abc123 from Stream embed snippet. */
    STREAM_CUSTOMER_SUBDOMAIN: string;
  }
}

export {};
