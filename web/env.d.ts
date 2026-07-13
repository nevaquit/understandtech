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
  }
}

export {};
