"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

type Msg = { role: "user" | "assistant"; content: string };

export function TutorChat({
  courseSlug,
  courseTitle,
  courseNumericId = 0,
}: {
  courseSlug: string;
  courseTitle: string;
  courseNumericId?: number;
}) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content: `Hi — I'm your AI tutor for ${courseTitle}. Ask me anything about this course.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const convId = useRef(crypto.randomUUID());
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    setError("");
    setBusy(true);

    const nextMessages: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setMessages((m) => [...m, { role: "assistant", content: "" }]);

    try {
      const tokenRes = await fetch("/api/auth/tutor-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseid: courseNumericId,
          conversation_id: convId.current,
        }),
      });
      if (!tokenRes.ok) {
        throw new Error(tokenRes.status === 401 ? "Please sign in to use the tutor." : "Could not mint tutor token");
      }
      const { token } = (await tokenRes.json()) as { token: string };

      const res = await fetch("https://ai.understandtech.app/tutor", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({ role, content })),
          context: {
            courseid: courseNumericId,
            activityid: null,
            conversation_id: convId.current,
          },
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error(`Tutor request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistant = "";
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? "";

        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim();
          if (data === "[DONE]") continue;
          try {
            const json = JSON.parse(data) as { token?: string; content?: string };
            const chunk = json.token ?? json.content ?? "";
            if (chunk) {
              assistant += chunk;
              const snapshot = assistant;
              setMessages((m) => {
                const copy = [...m];
                copy[copy.length - 1] = { role: "assistant", content: snapshot };
                return copy;
              });
            }
          } catch {
            /* ignore malformed SSE frames */
          }
        }
      }

      if (!assistant) {
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = {
            role: "assistant",
            content: "I couldn't generate a reply. Please try again.",
          };
          return copy;
        });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tutor error");
      setMessages((m) => m.slice(0, -1));
    } finally {
      setBusy(false);
    }
  }, [busy, courseNumericId, input, messages]);

  return (
    <div className="ut-card" style={{ display: "flex", flexDirection: "column", minHeight: "28rem" }}>
      <div
        style={{
          padding: "0.75rem 1.25rem",
          borderBottom: "1px solid var(--ut-border)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <strong>AI Tutor — {courseTitle}</strong>
        <Link href={`/courses/${courseSlug}`} className="btn btn-outline" style={{ padding: "0.35rem 0.75rem" }}>
          Back to course
        </Link>
      </div>

      <div style={{ flex: 1, padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem", overflowY: "auto" }}>
        {messages.map((msg, i) => (
          <div
            key={`${msg.role}-${i}`}
            style={{
              alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
              maxWidth: "85%",
              padding: "0.75rem 1rem",
              borderRadius: "var(--ut-radius)",
              background: msg.role === "user" ? "var(--ut-teal)" : "var(--ut-surface-2)",
              color: msg.role === "user" ? "#fff" : "var(--ut-text)",
              border: msg.role === "assistant" ? "1px solid var(--ut-border)" : "none",
              whiteSpace: "pre-wrap",
              lineHeight: 1.55,
            }}
          >
            {msg.content || (busy && i === messages.length - 1 ? "…" : "")}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {error && (
        <p style={{ color: "var(--ut-ocw-red)", padding: "0 1.25rem", margin: 0 }}>{error}</p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
        style={{
          display: "flex",
          gap: "0.5rem",
          padding: "0.75rem 1.25rem",
          borderTop: "1px solid var(--ut-border)",
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question…"
          disabled={busy}
          style={{
            flex: 1,
            padding: "0.65rem 0.85rem",
            border: "1px solid var(--ut-border)",
            borderRadius: "var(--ut-radius-sm)",
            font: "inherit",
          }}
        />
        <button type="submit" className="btn btn-primary" disabled={busy || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
