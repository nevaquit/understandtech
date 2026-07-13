import { getEnv } from "@/lib/cloudflare/env";

function requireBucket(env: CloudflareEnv): R2Bucket {
  if (!env.ASSETS_BUCKET) {
    throw new Error(
      "ASSETS_BUCKET binding missing — enable R2 and uncomment r2_buckets in wrangler.jsonc",
    );
  }
  return env.ASSETS_BUCKET;
}

export async function getAsset(key: string): Promise<R2ObjectBody | null> {
  const env = await getEnv();
  return requireBucket(env).get(key);
}

export async function putAsset(
  key: string,
  body: ReadableStream | ArrayBuffer | string,
  contentType: string,
): Promise<void> {
  const env = await getEnv();
  await requireBucket(env).put(key, body, {
    httpMetadata: { contentType },
  });
}

export async function deleteAsset(key: string): Promise<void> {
  const env = await getEnv();
  await requireBucket(env).delete(key);
}
