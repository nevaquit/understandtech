import type { Metadata } from "next";
import { html } from "@/content/marketing/certification";
import { MarketingHtml } from "@/components/MarketingHtml";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Certification — UnderstandTech",
  description:
    "Confidence-weighted assessments and industry-recognized credentials.",
};

export default function CertificationPage() {
  return (
    <>
      <link rel="stylesheet" href="/css/pages/certification.css" />
      <MarketingHtml html={html} />
    </>
  );
}
