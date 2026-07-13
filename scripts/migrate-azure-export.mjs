#!/usr/bin/env node
/**
 * Import Azure Postgres export JSON into Cloudflare D1 (local or remote).
 *
 * On the Azure Moodle VM (with DATABASE_URL / psql):
 *   mkdir -p exports
 *   psql "$DATABASE_URL" -t -A -c \
 *     "SELECT json_agg(row_to_json(t)) FROM (
 *        SELECT id::text, email, firstname, lastname
 *        FROM mdl_user WHERE deleted = 0 AND email <> ''
 *      ) t;" > exports/users.json
 *
 * Then from the monorepo:
 *   node scripts/migrate-azure-export.mjs --file exports/users.json --table users --remote
 *
 * NOTE: Moodle password hashes are NOT imported. Migrated users must call
 * POST /api/auth/set-password once to set a Cloudflare-native password.
 *
 * Accepts a JSON array OR NDJSON (one object per line).
 */
import { execSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const fileIdx = args.indexOf("--file");
const tableIdx = args.indexOf("--table");
const remote = args.includes("--remote");

if (fileIdx === -1 || tableIdx === -1) {
  console.error(
    "Usage: migrate-azure-export.mjs --file <json> --table users [--remote]",
  );
  process.exit(1);
}

const file = resolve(args[fileIdx + 1]);
const table = args[tableIdx + 1];
const flag = remote ? "--remote" : "--local";

if (!existsSync(file)) {
  console.error(`File not found: ${file}`);
  console.error(
    "Export users from Azure first — see script header. Without exports/users.json this step is blocked.",
  );
  process.exit(1);
}

const raw = readFileSync(file, "utf8").trim();
let rows;
try {
  if (raw.startsWith("[")) {
    rows = JSON.parse(raw);
  } else {
    rows = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => JSON.parse(l));
  }
} catch (e) {
  console.error("Could not parse export as JSON array or NDJSON:", e.message);
  process.exit(1);
}

if (!Array.isArray(rows) || rows.length === 0) {
  console.error("Export contained no rows");
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const webDir = join(here, "..", "web");
let imported = 0;

for (const row of rows) {
  if (table !== "users") {
    console.warn("Unsupported table:", table);
    break;
  }
  const id = String(row.id ?? "").replace(/'/g, "''");
  const email = String(row.email ?? "")
    .trim()
    .toLowerCase()
    .replace(/'/g, "''");
  if (!id || !email) continue;
  const display = `${row.firstname ?? ""} ${row.lastname ?? ""}`
    .trim()
    .replace(/'/g, "''");
  const sql = `INSERT OR IGNORE INTO users (id, email, display_name) VALUES ('${id}', '${email}', ${display ? `'${display}'` : "NULL"});`;
  execSync(
    `npx wrangler d1 execute understandtech-db ${flag} --command ${JSON.stringify(sql)}`,
    { cwd: webDir, stdio: "pipe" },
  );
  imported++;
}

console.log(`Imported ${imported} rows into ${table} (${flag})`);
console.log(
  "Migrated users have no password yet — they must POST /api/auth/set-password before signing in.",
);
