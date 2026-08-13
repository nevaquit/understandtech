import Script from "next/script";
import { cookies } from "next/headers";
import { getSessionFromCookies } from "@/lib/auth/session";

/**
 * Renders nav/footer placeholders; `/js/components.js` injects the full
 * design-system markup (ut-nav / ut-footer) on the client.
 * When signed in, placeholders carry data-authenticated so the injected
 * chrome shows Dashboard + Sign out instead of Log In / Trial CTAs.
 */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const session = await getSessionFromCookies(await cookies());
  const auth = session ? "true" : "false";

  return (
    <>
      <div id="ut-nav-placeholder" data-authenticated={auth} />
      {children}
      <div id="ut-footer-placeholder" data-authenticated={auth} />
      <Script src="/js/components.js" strategy="afterInteractive" />
      <Script src="/js/main.js" strategy="afterInteractive" />
    </>
  );
}

/** @deprecated Use SiteChrome — kept for any leftover imports */
export function SiteNav() {
  return <div id="ut-nav-placeholder" />;
}

/** @deprecated Use SiteChrome — kept for any leftover imports */
export function SiteFooter() {
  return <div id="ut-footer-placeholder" />;
}
