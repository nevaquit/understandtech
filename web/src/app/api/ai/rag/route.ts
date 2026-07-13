import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { verifyTutorJwt } from "@/lib/auth/jwt";

interface RagRequest {
  query?: string;
  embedding?: number[];
}

export async function POST(request: Request) {
  const auth = request.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await verifyTutorJwt(auth.slice(7));
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as RagRequest;
  const query = body.query?.trim() ?? "";
  if (!query) {
    return Response.json({ chunks: [] });
  }

  const db = await getDb();
  const rows = await db.select().from(schema.ragEmbeddings).limit(200);

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const chunks = rows
    .filter((row) => {
      const text = row.content.toLowerCase();
      return terms.some((t) => text.includes(t));
    })
    .slice(0, 8)
    .map((row) => ({
      content: row.content,
      source_type: row.sourceType,
    }));

  return Response.json({ chunks });
}
