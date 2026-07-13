import type { Metadata } from "next";
import { html } from "@/content/marketing/ai-tutor";
import { MarketingHtml } from "@/components/MarketingHtml";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "AI Tutor — UnderstandTech",
  description:
    "Adaptive AI tutoring that meets you at your level and guides you to mastery.",
};

export default function AiTutorPage() {
  return (
    <>
      <link rel="stylesheet" href="/css/pages/ai-tutor.css" />
      <MarketingHtml html={html} />
    </>
  );
}
