#!/usr/bin/env node
/**
 * Import Azure Postgres export JSON into Cloudflare D1 (local or remote).
 *
 * Export from Azure (run on VM or via psql):
 *   psql $DATABASE_URL -c "\copy (SELECT row_to_json(u) FROM mdl_user u WHERE deleted=0) TO 'users.json'"
 *
 * Usage:
 *   node scripts/migrate-azure-export.mjs --file exports/users.json --table users [--remote]
 */
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const fileIdx = args.indexOf("--file");
const tableIdx = args.indexOf("--table");
const remote = args.includes("--remote");

if (fileIdx === -1 || tableIdx === -1) {
  console.error("Usage: migrate-azure-export.mjs --file <json> --table users|scores [--remote]");
  process.exit(1);
}

const file = args[fileIdx + 1];
const table = args[tableIdx + 1];
const flag = remote ? "--remote" : "--local";
const rows = JSON.parse(readFileSync(file, "utf8"));

const webDir = new URL("../web", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");

for (const row of rows) {
  let sql;
  if (table === "users") {
    sql = `INSERT OR IGNORE INTO users (id, email, display_name) VALUES ('${row.id}', '${row.email}', '${esc(row.firstname + " " + row.lastname)}');`;
  } else {
    console.warn("Unsupported table:", table);
    continue;
  }
  execSync(`npx wrangler d1 execute understandtech-db ${flag} --command ${JSON.stringify(sql)}`, {
    cwd: webDir,
    stdio: "pipe",
  });
}

console.log(`Imported ${rows.length} rows into ${table}`);

function esc(s) {
  return String(s).replace(/'/g, "''");
}
