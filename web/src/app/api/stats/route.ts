import { getPlatformStats } from "@/lib/db/queries";

export async function GET() {
  const stats = await getPlatformStats();
  return Response.json({ stats });
}
