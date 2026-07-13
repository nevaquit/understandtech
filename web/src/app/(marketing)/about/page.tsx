import type { Metadata } from "next";
import { html } from "@/content/marketing/about";
import { MarketingHtml } from "@/components/MarketingHtml";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "About — UnderstandTech",
  description:
    "Meet the veteran-owned team building AI-powered tech certification.",
};

export default function AboutPage() {
  return (
    <>
      <link rel="stylesheet" href="/css/pages/about.css" />
      <MarketingHtml html={html} />
    </>
  );
}
