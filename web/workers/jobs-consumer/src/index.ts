import type { JobMessage } from "./types";

interface Env {
  DB: D1Database;
}

export default {
  async queue(batch: MessageBatch<JobMessage>, env: Env): Promise<void> {
    for (const message of batch.messages) {
      const job = message.body;

      try {
        await env.DB.prepare(
          "UPDATE job_log SET status = 'completed', completed_at = datetime('now') WHERE id = ?",
        )
          .bind(job.id)
          .run();

        message.ack();
      } catch (error) {
        console.error("Job failed", job.id, error);
        message.retry();
      }
    }
  },
};
