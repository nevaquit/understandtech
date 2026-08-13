import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth/session";
import { safeNextPath } from "@/lib/auth/safe-next";
import LoginClient from "./LoginClient";

type Props = { searchParams: Promise<{ next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const session = await getSessionFromCookies(await cookies());
  const params = await searchParams;
  const next = safeNextPath(params.next);

  if (session) {
    redirect(next);
  }

  return (
    <Suspense
      fallback={
        <main
          id="main-content"
          className="ut-section"
          style={{ paddingTop: "calc(var(--ut-nav-h, 72px) + 3rem)" }}
        >
          <div className="ut-container">Loading…</div>
        </main>
      }
    >
      <LoginClient />
    </Suspense>
  );
}
