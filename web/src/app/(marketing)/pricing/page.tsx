import type { Metadata } from "next";
import Script from "next/script";
import { html } from "@/content/marketing/pricing";
import { MarketingHtml } from "@/components/MarketingHtml";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Pricing — UnderstandTech",
  description:
    "14-day free trial. Standard and premium tiers with daily AI token budgets.",
};

export default function PricingPage() {
  return (
    <>
      <link rel="stylesheet" href="/css/pages/pricing.css" />
      <MarketingHtml html={html} />
      <Script src="/js/pricing-toggle.js" strategy="afterInteractive" />
    </>
  );
}
