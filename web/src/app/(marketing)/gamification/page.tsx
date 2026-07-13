import type { Metadata } from "next";
import { html } from "@/content/marketing/gamification";
import { MarketingHtml } from "@/components/MarketingHtml";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Gamification — UnderstandTech",
  description:
    "XP, streaks, and leaderboards that keep daily study compelling.",
};

export default function GamificationPage() {
  return (
    <>
      <link rel="stylesheet" href="/css/pages/gamification.css" />
      <MarketingHtml html={html} />
    </>
  );
}
