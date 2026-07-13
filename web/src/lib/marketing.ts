import { readFileSync } from "fs";
import { join } from "path";

/** Prefer importing from `@/content/marketing/*` — this loader is for build-time/Node only. */
export function loadMarketingHtml(name: string): string {
  return readFileSync(
    join(process.cwd(), "content/marketing", `${name}.html`),
    "utf8",
  );
}
