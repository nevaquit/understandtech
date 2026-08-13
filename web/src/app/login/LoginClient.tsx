"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Script from "next/script";
import { safeNextPath } from "@/lib/auth/safe-next";

type Mode = "login" | "register" | "claim";

export default function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = useMemo(
    () => safeNextPath(searchParams.get("next")),
    [searchParams],
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<Mode>("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const path =
      mode === "login"
        ? "/api/auth/login"
        : mode === "register"
          ? "/api/auth/register"
          : "/api/auth/set-password";
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error ?? "Request failed");
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Network error — please try again.");
    } finally {
      setBusy(false);
    }
  }

  const title =
    mode === "login" ? "Sign in" : mode === "register" ? "Create account" : "Claim account";
  const subtitle =
    mode === "claim"
      ? "Migrated from Moodle? Set a new password to access the Cloudflare platform."
      : "Access your UnderstandTech learning dashboard.";
  const cta =
    mode === "login" ? "Sign in" : mode === "register" ? "Register" : "Set password & continue";

  return (
    <>
      <div id="ut-nav-placeholder" data-authenticated="false" />
      <main
        id="main-content"
        className="ut-section"
        style={{ paddingTop: "calc(var(--ut-nav-h, 72px) + 3rem)" }}
      >
        <div className="ut-container" style={{ maxWidth: "420px" }}>
          <h1 className="ut-h2" style={{ marginBottom: "0.5rem" }}>
            {title}
          </h1>
          <p className="ut-body" style={{ color: "var(--ut-text-muted)", marginBottom: "1.5rem" }}>
            {subtitle}
          </p>
          <form onSubmit={submit} className="ut-card" style={{ padding: "1.5rem" }}>
            <label className="ut-body" style={{ display: "block", marginBottom: "1rem" }}>
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  display: "block",
                  width: "100%",
                  marginTop: "0.35rem",
                  padding: "0.65rem 0.75rem",
                  border: "1px solid var(--ut-border)",
                  borderRadius: "0.5rem",
                  font: "inherit",
                }}
              />
            </label>
            <label className="ut-body" style={{ display: "block", marginBottom: "1rem" }}>
              Password
              <input
                type="password"
                required
                minLength={8}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  display: "block",
                  width: "100%",
                  marginTop: "0.35rem",
                  padding: "0.65rem 0.75rem",
                  border: "1px solid var(--ut-border)",
                  borderRadius: "0.5rem",
                  font: "inherit",
                }}
              />
            </label>
            {error && (
              <p role="alert" style={{ color: "var(--ut-ocw-red)", marginBottom: "1rem" }}>
                {error}
              </p>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%" }}
              disabled={busy}
              aria-busy={busy}
            >
              {busy ? "Please wait…" : cta}
            </button>
          </form>
          <div style={{ display: "grid", gap: "0.5rem", marginTop: "1rem" }}>
            {mode !== "login" && (
              <button type="button" className="btn btn-outline" onClick={() => setMode("login")}>
                Have an account? Sign in
              </button>
            )}
            {mode !== "register" && (
              <button type="button" className="btn btn-outline" onClick={() => setMode("register")}>
                Need an account? Register
              </button>
            )}
            {mode !== "claim" && (
              <button type="button" className="btn btn-outline" onClick={() => setMode("claim")}>
                Migrated from Moodle? Claim account
              </button>
            )}
          </div>
        </div>
      </main>
      <div id="ut-footer-placeholder" data-authenticated="false" />
      <Script src="/js/components.js" strategy="afterInteractive" />
      <Script src="/js/main.js" strategy="afterInteractive" />
    </>
  );
}
