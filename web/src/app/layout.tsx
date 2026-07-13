import type { Metadata } from "next";
import "./globals.css";

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&family=Share+Tech+Mono&display=swap";

export const metadata: Metadata = {
  title: "UnderstandTech — Master Technology. Earn Credentials. Advance Your Career.",
  description:
    "UnderstandTech — The AI-powered certification platform that turns complex technology into mastery. Adaptive AI tutoring, gamified learning, and industry-recognized credentials.",
  metadataBase: new URL("https://understandtech.app"),
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "UnderstandTech — AI-Powered Tech Certification Platform",
    description:
      "UnderstandTech — The AI-powered certification platform that turns complex technology into mastery. Adaptive AI tutoring, gamified learning, and industry-recognized credentials.",
    url: "https://understandtech.app/",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "UnderstandTech" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "UnderstandTech — AI-Powered Tech Certification Platform",
    description:
      "Adaptive AI tutoring, gamified learning, and industry-recognized credentials.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href={FONT_HREF} />
        <link rel="stylesheet" href="/css/design-system.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
