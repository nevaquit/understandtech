#!/usr/bin/env node
/**
 * Seed lessons (+ optional sample CTF labs) from content/ into D1.
 * Usage: node scripts/seed-lessons-to-d1.mjs [--local|--remote]
 */
import { execSync } from "node:child_process";
import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const webDir = join(root, "web");
const contentRoot = join(root, "content");
const flag = process.argv.includes("--remote") ? "--remote" : "--local";
const tmpSql = join(webDir, "tmp-seed-lessons.sql");

const tracks = [
  { dir: "security-plus", courseId: "course-sec701", courseSlug: "sec701" },
  { dir: "network-plus", courseId: "course-net009", courseSlug: "net009" },
  { dir: "a-plus", courseId: "course-aplus", courseSlug: "aplus" },
];

const statements = [];
let lessonCount = 0;
let labCount = 0;

for (const track of tracks) {
  const lessonsDir = join(contentRoot, track.dir, "lessons");
  if (existsSync(lessonsDir)) {
    const files = readdirSync(lessonsDir).filter((f) => f.endsWith(".html")).sort();
    files.forEach((file, index) => {
      const slug = basename(file, ".html");
      const title = slug.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      const html = readFileSync(join(lessonsDir, file), "utf8").slice(0, 100_000);
      const id = randomUUID();
      statements.push(
        `INSERT OR IGNORE INTO lessons (id, course_id, slug, title, html_body, sort_order) VALUES ('${id}', '${track.courseId}', ${sqlQuote(slug)}, ${sqlQuote(title)}, ${sqlQuote(html)}, ${index});`,
      );
      lessonCount++;
    });
  }

  const labsDir = join(contentRoot, track.dir, "labs");
  if (existsSync(labsDir)) {
    const files = readdirSync(labsDir).filter((f) => f.endsWith(".html")).sort();
    files.forEach((file) => {
      const slug = basename(file, ".html");
      const title = slug.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
      const html = readFileSync(join(labsDir, file), "utf8").slice(0, 50_000);
      const id = randomUUID();
      // Stored regex body for RegExp(flagRegex, "i") — matches FLAG{...}
      const flagRegex = "FLAG\\{[A-Za-z0-9_-]+\\}";
      statements.push(
        `INSERT OR IGNORE INTO ctf_labs (id, course_id, slug, title, html_body, flag_regex, xp_award) VALUES ('${id}', '${track.courseId}', ${sqlQuote(slug)}, ${sqlQuote(title)}, ${sqlQuote(html)}, ${sqlQuote(flagRegex)}, 100);`,
      );
      labCount++;
    });
  }
}

if (statements.length === 0) {
  console.log("No lesson/lab HTML found under content/");
  process.exit(0);
}

mkdirSync(join(webDir, "tmp"), { recursive: true });
writeFileSync(tmpSql, statements.join("\n"), "utf8");

execSync(`npx wrangler d1 execute understandtech-db ${flag} --file=${tmpSql}`, {
  cwd: webDir,
  stdio: "inherit",
});

console.log(`Seeded ${lessonCount} lessons and ${labCount} labs into D1 (${flag})`);

function sqlQuote(s) {
  return `'${String(s).replace(/'/g, "''")}'`;
}
