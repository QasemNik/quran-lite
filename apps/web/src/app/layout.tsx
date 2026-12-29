import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@/styles/global.css";
import "@/styles/foundation.css";
import "@/styles/surah-seo.css";
import { getPublicSiteUrl } from "@/lib/site-url";

const publicSiteUrl = getPublicSiteUrl();

export const metadata: Metadata = {
  title: {
    default: "Quran Lite | القرآن الكريم",
    template: "%s | Quran Lite",
  },
  description: "قارئ القرآن الكريم مع التفسير الميسّر وتفسير الجلالين",
  applicationName: "Quran Lite",
  ...(publicSiteUrl
    ? {
        metadataBase: publicSiteUrl,
        alternates: { canonical: new URL("/", publicSiteUrl) },
        openGraph: {
          type: "website",
          locale: "ar_AR",
          siteName: "Quran Lite",
          url: publicSiteUrl,
          title: "Quran Lite | القرآن الكريم",
          description: "قارئ القرآن الكريم مع البحث في الآيات والتفسير.",
        },
      }
    : {}),
  icons: { icon: "/assets/quran-logo.svg" },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#164c35",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
