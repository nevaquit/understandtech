"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CompleteLessonButton({
  courseSlug,
  lessonSlug,
  initiallyComplete,
}: {
  courseSlug: string;
  lessonSlug: string;
  initiallyComplete: boolean;
}) {
  const router = useRouter();
  const [done, setDone] = useState(initiallyComplete);
  const [busy, setBusy] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(0);
  const [error, setError] = useState("");

  async function markComplete() {
    if (done || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(
        `/api/courses/${courseSlug}/lessons/${lessonSlug}/complete`,
        { method: "POST" },
      );
      const data = (await res.json()) as { error?: string; xpAwarded?: number };
      if (!res.ok) {
        setError(data.error ?? "Could not save progress");
        return;
      }
      setDone(true);
      setXpAwarded(data.xpAwarded ?? 0);
      router.refresh();
    } catch {
      setError("Network error");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <p style={{ color: "var(--ut-teal-on-light)", fontWeight: 600, marginTop: "1rem" }}>
        ✓ Lesson completed
        {xpAwarded > 0 ? ` · +${xpAwarded} XP` : ""}
      </p>
    );
  }

  return (
    <div style={{ marginTop: "1.25rem" }}>
      <button type="button" className="btn btn-primary" disabled={busy} onClick={markComplete}>
        {busy ? "Saving…" : "Mark lesson complete"}
      </button>
      {error && <p role="alert" style={{ color: "var(--ut-ocw-red)", marginTop: "0.5rem" }}>{error}</p>}
    </div>
  );
}
