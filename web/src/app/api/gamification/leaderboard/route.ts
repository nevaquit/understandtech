import { getXpLeaderboard } from "@/lib/db/queries";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const raw = Number(url.searchParams.get("limit") ?? "10");
  const limit = Number.isFinite(raw) ? raw : 10;
  const entries = await getXpLeaderboard(limit);
  return Response.json({ entries });
}
