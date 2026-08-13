"use client";

import { useState } from "react";
import Link from "next/link";

export type PracticeQuestion = {
  id: string;
  prompt: string;
  choices: string[];
};

type SubmitResult = {
  score: number;
  maxScore: number;
  scorePct: number;
  passed: boolean;
  passPct: number;
  xp: number;
  results: { questionId: string; correct: boolean; correctIndex: number }[];
  error?: string;
};

export function PracticeQuizForm({
  courseSlug,
  questions,
}: {
  courseSlug: string;
  questions: PracticeQuestion[];
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [error, setError] = useState("");

  const allAnswered = questions.every((q) => typeof answers[q.id] === "number");
  const answeredCount = questions.filter((q) => typeof answers[q.id] === "number").length;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!allAnswered) {
      setError("Answer every question before submitting.");
      return;
    }
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch(`/api/courses/${courseSlug}/practice/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = (await res.json()) as SubmitResult;
      if (!res.ok) {
        setError(data.error ?? "Submit failed");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error");
    } finally {
      setBusy(false);
    }
  }

  const resultById = new Map(result?.results.map((r) => [r.questionId, r]) ?? []);

  return (
    <form onSubmit={submit}>
      {!result && questions.length > 0 && (
        <p
          className="ut-eyebrow"
          style={{ margin: "1rem 0 0" }}
          aria-live="polite"
        >
          Answered {answeredCount} / {questions.length}
        </p>
      )}
      <ol style={{ listStyle: "none", padding: 0, margin: "1.5rem 0 0" }}>
        {questions.map((q, qi) => {
          const graded = resultById.get(q.id);
          return (
            <li
              key={q.id}
              className="ut-card"
              style={{ padding: "1.25rem", marginBottom: "1rem" }}
            >
              <fieldset style={{ border: "none", margin: 0, padding: 0 }}>
                <legend className="ut-eyebrow" style={{ margin: 0, padding: 0 }}>
                  Question {qi + 1}
                </legend>
                <p className="ut-body" style={{ margin: "0.5rem 0 1rem", fontWeight: 600 }}>
                  {q.prompt}
                </p>
                <div role="radiogroup" aria-label={`Question ${qi + 1}`} style={{ display: "grid", gap: "0.5rem" }}>
                  {q.choices.map((choice, ci) => {
                    const selected = answers[q.id] === ci;
                    let border = "1px solid var(--ut-border, #e5e7eb)";
                    let bg = "transparent";
                    if (graded) {
                      if (ci === graded.correctIndex) {
                        border = "1px solid var(--ut-teal, #1A8A7D)";
                        bg = "rgba(26, 138, 125, 0.08)";
                      } else if (selected && !graded.correct) {
                        border = "1px solid var(--ut-ocw-red, #b91c1c)";
                        bg = "rgba(185, 28, 28, 0.06)";
                      }
                    } else if (selected) {
                      border = "1px solid var(--ut-teal, #1A8A7D)";
                      bg = "rgba(26, 138, 125, 0.06)";
                    }
                    return (
                      <label
                        key={`${q.id}-${ci}`}
                        style={{
                          display: "flex",
                          gap: "0.65rem",
                          alignItems: "flex-start",
                          padding: "0.65rem 0.85rem",
                          border,
                          borderRadius: "6px",
                          background: bg,
                          cursor: result ? "default" : "pointer",
                        }}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          value={ci}
                          checked={selected}
                          disabled={Boolean(result)}
                          onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: ci }))}
                          style={{ marginTop: "0.2rem" }}
                        />
                        <span className="ut-body" style={{ margin: 0 }}>
                          {choice}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </li>
          );
        })}
      </ol>

      {error && (
        <p role="alert" style={{ color: "var(--ut-ocw-red, #b91c1c)", marginBottom: "1rem" }}>
          {error}
        </p>
      )}

      {result && (
        <div
          className="ut-card"
          role="status"
          style={{
            padding: "1.25rem",
            marginBottom: "1rem",
            borderLeft: `3px solid ${result.passed ? "var(--ut-teal, #1A8A7D)" : "var(--ut-ocw-red, #b91c1c)"}`,
          }}
        >
          <p className="ut-h4" style={{ margin: 0 }}>
            {result.passed ? "Passed" : "Not yet"} — {result.score}/{result.maxScore} (
            {result.scorePct}%)
          </p>
          <p className="ut-body" style={{ margin: "0.5rem 0 0", color: "var(--ut-text-muted)" }}>
            Pass mark {result.passPct}% · +{result.xp} XP
          </p>
        </div>
      )}

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
        {!result ? (
          <button type="submit" className="btn btn-primary" disabled={busy || !allAnswered}>
            {busy ? "Scoring…" : "Submit quiz"}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setResult(null);
              setAnswers({});
              setError("");
            }}
          >
            Retake
          </button>
        )}
        <Link href={`/courses/${courseSlug}`} className="btn btn-outline">
          ← Back to course
        </Link>
      </div>
    </form>
  );
}
