import Script from "next/script";

/**
 * Renders nav/footer placeholders; `/js/components.js` injects the full
 * design-system markup (ut-nav / ut-footer) on the client.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div id="ut-nav-placeholder" />
      {children}
      <div id="ut-footer-placeholder" />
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
