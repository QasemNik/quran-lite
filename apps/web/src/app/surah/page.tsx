import type { Metadata } from "next";
import Link from "next/link";
import { getSurahList } from "@/lib/surah-seo-data";
import { getPublicSiteUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const title = "فهرس سور القرآن الكريم";
  const description = "فهرس سور القرآن الكريم الـ 114 مع روابط مباشرة لقراءة كل سورة.";
  const siteUrl = getPublicSiteUrl();
  const canonicalUrl = siteUrl ? new URL("/surah", siteUrl) : undefined;

  return {
    title,
    description,
    alternates: canonicalUrl ? { canonical: canonicalUrl } : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "ar_AR",
      siteName: "Quran Lite",
      url: canonicalUrl,
    },
  };
}

export default async function SurahIndexPage() {
  const surahs = await getSurahList();
  const totalAyahs = surahs.reduce((total, surah) => total + surah.numberOfAyahs, 0);

  return (
    <main className="surah-seo-page" dir="rtl" lang="ar">
      <nav className="surah-breadcrumbs" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">فهرس السور</span>
      </nav>
      <header className="surah-seo-header">
        <p className="surah-seo-kicker">القرآن الكريم</p>
        <h1>فهرس سور القرآن الكريم</h1>
        <p className="surah-seo-details">{surahs.length} سورة · {totalAyahs} آية</p>
        <p>اختر سورة لقراءة نصها الكامل مع روابط مباشرة إلى آياتها.</p>
      </header>
      <ol className="surah-seo-index">
        {surahs.map((surah) => (
          <li key={surah.number}>
            <Link href={`/surah/${surah.number}`}>
              <span className="surah-seo-index-number">{surah.number}</span>
              <span className="surah-seo-index-name">{surah.name}</span>
              <span className="surah-seo-index-count">{surah.numberOfAyahs} آيات</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
