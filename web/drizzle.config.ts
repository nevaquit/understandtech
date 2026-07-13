import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./d1/migrations",
  dialect: "sqlite",
  driver: "d1-http",
  dbCredentials: {
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID ?? "365965a7234fe266200abe63be3b63ba",
    databaseId: process.env.CLOUDFLARE_D1_DATABASE_ID ?? "83811168-e90c-4d3b-b028-60279c7d452f",
    token: process.env.CLOUDFLARE_API_TOKEN!,
  },
});
