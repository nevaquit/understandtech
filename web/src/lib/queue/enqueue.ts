import { getDb, schema } from "@/lib/db";
import { getEnv } from "@/lib/cloudflare/env";
import type { JobMessage } from "@/lib/queue/types";

export async function enqueueJob(message: JobMessage): Promise<void> {
  const env = await getEnv();
  await env.JOBS.send(message);
}

export async function logJobPending(message: JobMessage): Promise<void> {
  const db = await getDb();
  await db.insert(schema.jobLog).values({
    id: message.id,
    jobType: message.type,
    payload: JSON.stringify(message.payload),
    status: "pending",
  });
}
