"use client";

import { useState } from "react";
import Link from "next/link";

export function LabSubmitForm({
  courseSlug,
  labSlug,
}: {
  courseSlug: string;
  labSlug: string;
}) {
  const [flag, setFlag] = useState("");
  const [result, setResult] = useState<"idle" | "ok" | "fail" | "error">("idle");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setResult("idle");
    try {
      const res = await fetch(`/api/courses/${courseSlug}/labs/${labSlug}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flag }),
      });
      const data = (await res.json()) as { success?: boolean; error?: string; xp?: number };
      if (!res.ok) {
        setResult("error");
        setMessage(data.error ?? "Submission failed");
        return;
      }
      if (data.success) {
        setResult("ok");
        setMessage(`Correct! +${data.xp ?? 0} XP`);
      } else {
        setResult("fail");
        setMessage("Incorrect flag — try again.");
      }
    } catch {
      setResult("error");
      setMessage("Network error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="ut-card" style={{ padding: "1.25rem", marginTop: "1.5rem" }}>
      <label className="ut-body" style={{ display: "block", marginBottom: "0.5rem" }}>
        Submit flag
      </label>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <input
          value={flag}
          onChange={(e) => setFlag(e.target.value)}
          placeholder="FLAG{…}"
          required
          style={{
            flex: 1,
            minWidth: "12rem",
            padding: "0.65rem 0.85rem",
            border: "1px solid var(--ut-border)",
            borderRadius: "var(--ut-radius-sm)",
            font: "inherit",
            fontFamily: "var(--ut-font-mono)",
          }}
        />
        <button type="submit" className="btn btn-primary" disabled={busy}>
          Submit
        </button>
      </div>
      {result !== "idle" && (
        <p
          style={{
            marginTop: "0.75rem",
            color:
              result === "ok"
                ? "var(--ut-teal-on-light)"
                : result === "fail"
                  ? "var(--ut-ocw-red)"
                  : "var(--ut-ocw-red)",
          }}
        >
          {message}
        </p>
      )}
      <p style={{ marginTop: "1rem" }}>
        <Link href={`/courses/${courseSlug}`}>← Back to course</Link>
      </p>
    </form>
  );
}
