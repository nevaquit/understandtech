import type { Metadata } from "next";
import { html } from "@/content/marketing/home";
import { MarketingHtml } from "@/components/MarketingHtml";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "UnderstandTech — Master Technology. Earn Credentials. Advance Your Career.",
  description:
    "UnderstandTech — The AI-powered certification platform that turns complex technology into mastery. Adaptive AI tutoring, gamified learning, and industry-recognized credentials.",
};

export default function HomePage() {
  return (
    <>
      <link rel="stylesheet" href="/css/pages/home.css" />
      <MarketingHtml html={html} />
    </>
  );
}
