"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const path = mode === "login" ? "/api/auth/login" : "/api/auth/register";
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
    router.push("/dashboard");
  }

  return (
    <>
      <div id="ut-nav-placeholder" />
      <main id="main-content" className="ut-section" style={{ paddingTop: "calc(var(--ut-nav-h, 72px) + 3rem)" }}>
        <div className="ut-container" style={{ maxWidth: "420px" }}>
          <h1 className="ut-h2" style={{ marginBottom: "0.5rem" }}>
            {mode === "login" ? "Sign in" : "Create account"}
          </h1>
          <p className="ut-body" style={{ color: "var(--ut-text-muted)", marginBottom: "1.5rem" }}>
            Access your UnderstandTech learning dashboard.
          </p>
          <form
            onSubmit={submit}
            className="ut-card"
            style={{ padding: "1.5rem" }}
          >
            <label className="ut-body" style={{ display: "block", marginBottom: "1rem" }}>
              Email
              <input
                type="email"
                required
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
              <p style={{ color: "var(--ut-ocw-red)", marginBottom: "1rem" }}>
                {error}
              </p>
            )}
            <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
              {mode === "login" ? "Sign in" : "Register"}
            </button>
          </form>
          <button
            type="button"
            className="btn btn-outline"
            style={{ marginTop: "1rem", width: "100%" }}
            onClick={() => setMode(mode === "login" ? "register" : "login")}
          >
            {mode === "login" ? "Need an account? Register" : "Have an account? Sign in"}
          </button>
        </div>
      </main>
      <div id="ut-footer-placeholder" />
      <Script src="/js/components.js" strategy="afterInteractive" />
      <Script src="/js/main.js" strategy="afterInteractive" />
    </>
  );
}
