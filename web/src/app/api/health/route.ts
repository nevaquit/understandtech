import { getEnv } from "@/lib/cloudflare/env";

export async function GET() {
  const env = await getEnv();

  let dbStatus: "ok" | "error" = "error";
  try {
    await env.DB.prepare("SELECT 1 AS ok").first();
    dbStatus = "ok";
  } catch {
    dbStatus = "error";
  }

  return Response.json({
    status: dbStatus === "ok" ? "healthy" : "degraded",
    service: "understandtech",
    runtime: "cloudflare-workers",
    environment: env.APP_ENV,
    checks: {
      database: dbStatus,
    },
    timestamp: new Date().toISOString(),
  });
}
