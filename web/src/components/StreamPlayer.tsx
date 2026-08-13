"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Refresh before 60s JWT expiry (matches Moodle stream_player). */
const REFRESH_MS = 50_000;

export function StreamPlayer({
  courseSlug,
  lessonSlug,
  initialIframeSrc,
}: {
  courseSlug: string;
  lessonSlug: string;
  initialIframeSrc: string;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/stream/iframe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug, lessonSlug }),
      });
      const data = (await res.json()) as { iframeSrc?: string; error?: string };
      if (!res.ok || !data.iframeSrc) {
        setError(data.error ?? "Could not refresh video URL");
        return;
      }
      if (iframeRef.current) {
        iframeRef.current.src = data.iframeSrc;
      }
      setError("");
    } catch {
      setError("Network error refreshing video");
    }
  }, [courseSlug, lessonSlug]);

  useEffect(() => {
    let id: number | undefined;

    const start = () => {
      if (id !== undefined) return;
      id = window.setInterval(refresh, REFRESH_MS);
    };
    const stop = () => {
      if (id === undefined) return;
      window.clearInterval(id);
      id = undefined;
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") stop();
      else start();
    };

    if (document.visibilityState !== "hidden") start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refresh]);

  return (
    <div style={{ margin: "1.5rem 0" }}>
      <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9" }}>
        <iframe
          ref={iframeRef}
          title="Lesson video"
          src={initialIframeSrc}
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            border: "none",
            borderRadius: "4px",
          }}
        />
      </div>
      {error ? (
        <p role="status" style={{ color: "var(--ut-gold, #C9A227)", marginTop: "0.5rem" }}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
