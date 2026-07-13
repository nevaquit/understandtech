import { Suspense } from "react";
import LoginClient from "./LoginClient";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="ut-section">
          <div className="ut-container">Loading…</div>
        </main>
      }
    >
      <LoginClient />
    </Suspense>
  );
}
