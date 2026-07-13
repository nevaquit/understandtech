#!/usr/bin/env node
/**
 * Seed lesson HTML from content/ into D1 rag_embeddings.
 * Usage: node scripts/seed-content-to-d1.mjs [--local|--remote]
 */
import { execSync } from "node:child_process";
import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const webDir = join(root, "web");
const contentRoot = join(root, "content");
const flag = process.argv.includes("--remote") ? "--remote" : "--local";
const tmpSql = join(webDir, "tmp-seed-rag.sql");

const tracks = [
  { dir: "security-plus", courseId: "course-sec701" },
  { dir: "network-plus", courseId: "course-net009" },
  { dir: "a-plus", courseId: "course-aplus" },
];

const statements = [];
for (const track of tracks) {
  const lessonsDir = join(contentRoot, track.dir, "lessons");
  if (!existsSync(lessonsDir)) {
    console.warn("Skip missing:", lessonsDir);
    continue;
  }
  for (const file of readdirSync(lessonsDir)) {
    if (!file.endsWith(".html")) continue;
    const html = readFileSync(join(lessonsDir, file), "utf8").slice(0, 8000);
    const id = randomUUID();
    statements.push(
      `INSERT OR IGNORE INTO rag_embeddings (id, course_id, source_type, content) VALUES ('${id}', '${track.courseId}', 'lesson', ${sqlQuote(html)});`,
    );
  }
}

if (statements.length === 0) {
  console.log("No lesson files found under content/*/lessons/");
  process.exit(0);
}

mkdirSync(join(webDir, "tmp"), { recursive: true });
writeFileSync(tmpSql, statements.join("\n"), "utf8");

execSync(`npx wrangler d1 execute understandtech-db ${flag} --file=${tmpSql}`, {
  cwd: webDir,
  stdio: "inherit",
});

console.log(`Seeded ${statements.length} lesson chunks into D1 (${flag})`);

function sqlQuote(s) {
  return `'${s.replace(/'/g, "''")}'`;
}
