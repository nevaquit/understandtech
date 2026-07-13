import { newId } from "@/lib/auth/crypto";
import { verifyWebhookHmac } from "@/lib/auth/jwt";
import { getDb, schema } from "@/lib/db";

interface WebhookPayload {
  conversation_id?: string;
  userid: number;
  courseid: number;
  cmid: number | null;
  messages?: Array<{ role: string; content: string }>;
  route?: string;
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  tier?: string;
  provider?: string;
}

export async function POST(request: Request) {
  const bodyText = await request.text();
  const signature = request.headers.get("X-Moodle-Signature") ?? "";

  if (!(await verifyWebhookHmac(bodyText, signature))) {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  const payload = JSON.parse(bodyText) as WebhookPayload;
  const db = await getDb();
  const userId = String(payload.userid);
  const convId = payload.conversation_id || newId();

  await db.insert(schema.aitutorConversations).values({
    id: convId,
    userId,
    courseId: String(payload.courseid),
    activityId: payload.cmid != null ? String(payload.cmid) : null,
  }).onConflictDoNothing();

  for (const msg of payload.messages ?? []) {
    if (!msg.content) continue;
    await db.insert(schema.aitutorMessages).values({
      id: newId(),
      conversationId: convId,
      role: msg.role as "user" | "assistant" | "system",
      content: msg.content,
    });
  }

  await db.insert(schema.tutorUsage).values({
    id: newId(),
    userId,
    courseId: payload.courseid,
    route: payload.route ?? "tutor",
    promptTokens: payload.prompt_tokens ?? 0,
    completionTokens: payload.completion_tokens ?? 0,
    totalTokens: payload.total_tokens ?? 0,
    provider: payload.provider ?? null,
    tier: payload.tier ?? "standard",
  });

  return Response.json({ ok: true });
}
