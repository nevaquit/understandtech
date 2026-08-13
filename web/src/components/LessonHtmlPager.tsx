"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

const MIN_WORDS = 800;
const TARGET_WORDS = 1000;
const MAX_WORDS = 1200;
const MIN_CHARS = 4000;
const TARGET_CHARS = 5000;
const MAX_CHARS = 6000;

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function wordCount(html: string): number {
  const text = stripTags(html);
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

/** Split before h2/h3 openings; returns null if fewer than 2 sections. */
function splitByHeadings(html: string): string[] | null {
  const parts = html
    .split(/(?=<h[23]\b[^>]*>)/i)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length >= 2 ? parts : null;
}

/** Split on block closings into ~800–1200 words / ~4000–6000 chars pages. */
function splitByBudget(html: string): string[] {
  const trimmed = html.trim();
  if (!trimmed) return [html];

  const words = wordCount(trimmed);
  const chars = stripTags(trimmed).length;
  if (words <= MAX_WORDS && chars <= MAX_CHARS) {
    return [trimmed];
  }

  const blocks = trimmed
    .split(/(?<=<\/(?:p|div|ul|ol|li|blockquote|pre|table|h[1-6]|section|article|figure)>)/i)
    .filter((b) => b.length > 0);

  if (blocks.length < 2) {
    // Hard split by character budget on the raw string as last resort
    const pages: string[] = [];
    for (let i = 0; i < trimmed.length; i += TARGET_CHARS) {
      pages.push(trimmed.slice(i, i + TARGET_CHARS));
    }
    return pages.length ? pages : [trimmed];
  }

  const pages: string[] = [];
  let buf = "";
  let bufWords = 0;
  let bufChars = 0;

  for (const block of blocks) {
    const bw = wordCount(block);
    const bc = stripTags(block).length;
    const wouldWords = bufWords + bw;
    const wouldChars = bufChars + bc;
    const overBudget =
      buf.length > 0 &&
      ((wouldWords > TARGET_WORDS && bufWords >= MIN_WORDS) ||
        (wouldChars > TARGET_CHARS && bufChars >= MIN_CHARS) ||
        wouldWords > MAX_WORDS ||
        wouldChars > MAX_CHARS);

    if (overBudget) {
      pages.push(buf);
      buf = block;
      bufWords = bw;
      bufChars = bc;
    } else {
      buf += block;
      bufWords = wouldWords;
      bufChars = wouldChars;
    }
  }
  if (buf.trim()) pages.push(buf);
  return pages.length ? pages : [trimmed];
}

export function paginateLessonHtml(html: string): string[] {
  const byHeadings = splitByHeadings(html);
  if (byHeadings) return byHeadings;
  return splitByBudget(html);
}

export function LessonHtmlPager({
  html,
  footer,
}: {
  html: string;
  /** Rendered only on the last page (e.g. CompleteLessonButton). */
  footer?: ReactNode;
}) {
  const pages = useMemo(() => paginateLessonHtml(html), [html]);
  const [page, setPage] = useState(0);
  const total = Math.max(pages.length, 1);
  const index = Math.min(Math.max(page, 0), total - 1);
  const isLast = index >= total - 1;
  const skipScrollRef = useRef(true);

  useEffect(() => {
    setPage(0);
    skipScrollRef.current = true;
  }, [html]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.target as HTMLElement | null)?.isContentEditable) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setPage((p) => Math.max(0, p - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setPage((p) => Math.min(total - 1, p + 1));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  useEffect(() => {
    if (skipScrollRef.current) {
      skipScrollRef.current = false;
      return;
    }
    const el = document.getElementById("lesson-html-pager");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [index]);

  if (total <= 1) {
    return (
      <>
        <article
          id="lesson-html-pager"
          className="ut-card"
          style={{ padding: "1.5rem", lineHeight: 1.75 }}
          dangerouslySetInnerHTML={{ __html: pages[0] ?? html }}
        />
        {footer}
      </>
    );
  }

  return (
    <div id="lesson-html-pager">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          flexWrap: "wrap",
          marginBottom: "0.75rem",
        }}
      >
        <p
          className="ut-eyebrow"
          style={{ margin: 0 }}
          aria-live="polite"
        >
          Page {index + 1} / {total}
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn btn-outline"
            disabled={index <= 0}
            aria-label={`Previous page (${index} of ${total})`}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            ← Previous
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={isLast}
            aria-label={`Next page (${index + 2} of ${total})`}
            onClick={() => setPage((p) => Math.min(total - 1, p + 1))}
          >
            Next →
          </button>
        </div>
      </div>
      <article
        className="ut-card"
        style={{ padding: "1.5rem", lineHeight: 1.75 }}
        aria-label={`Lesson content, page ${index + 1} of ${total}`}
        dangerouslySetInnerHTML={{ __html: pages[index] ?? "" }}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          flexWrap: "wrap",
          marginTop: "1rem",
        }}
      >
        <p style={{ margin: 0, color: "var(--ut-navy)", opacity: 0.7, fontSize: "0.9rem" }}>
          {index + 1} / {total}
        </p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn btn-outline"
            disabled={index <= 0}
            aria-label={`Previous page (${index} of ${total})`}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            ← Previous
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={isLast}
            aria-label={`Next page (${index + 2} of ${total})`}
            onClick={() => setPage((p) => Math.min(total - 1, p + 1))}
          >
            Next →
          </button>
        </div>
      </div>
      {isLast ? footer : null}
    </div>
  );
}
