import { cookies } from "next/headers";
import { signTutorJwt } from "@/lib/auth/jwt";
import { getSession, sessionCookieName } from "@/lib/auth/session";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(sessionCookieName())?.value;
  if (!sessionId) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  const session = await getSession(sessionId);
  if (!session) {
    return Response.json({ error: "Invalid session" }, { status: 401 });
  }

  const body = (await request.json()) as {
    courseid?: number;
    activityid?: number | null;
    conversation_id?: string;
  };

  const token = await signTutorJwt(
    session.userId,
    {
      courseid: body.courseid ?? 0,
      activityid: body.activityid ?? null,
      conversation_id: body.conversation_id ?? crypto.randomUUID(),
    },
    session.tier,
  );

  return Response.json({ token });
}
