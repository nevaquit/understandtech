"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function StudyPlanActions({
  courseSlug,
  hasPlan,
}: {
  courseSlug: string;
  hasPlan: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function generate() {
    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/courses/${courseSlug}/study-plan`, {
          method: "POST",
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setError(data.error ?? "Could not generate plan");
          return;
        }
        router.refresh();
      } catch {
        setError("Network error");
      }
    });
  }

  return (
    <div style={{ marginTop: "1.5rem" }}>
      <button
        type="button"
        className="btn btn-primary"
        onClick={generate}
        disabled={pending}
        aria-busy={pending}
      >
        {pending
          ? "Generating…"
          : hasPlan
            ? "Regenerate weekly plan"
            : "Generate weekly plan"}
      </button>
      {error ? (
        <p
          role="alert"
          className="ut-body"
          style={{ marginTop: "0.75rem", color: "#b00020" }}
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
