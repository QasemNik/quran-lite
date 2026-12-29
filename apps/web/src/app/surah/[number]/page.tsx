import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicSiteUrl } from "@/lib/site-url";
import { getSurahEdition, getSurahList } from "@/lib/surah-seo-data";
import { toArabicIndicDigits } from "@/lib/arabicDigits";

export const dynamicParams = false;

interface SurahPageProps {
  params: Promise<{ number: string }>;
}

function parseSurahNumber(value: string): number | null {
  if (!/^\d{1,3}$/.test(value)) return null;
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= 114 ? number : null;
}

export async function generateStaticParams() {
  const surahs = await getSurahList();
  return surahs.map((surah) => ({ number: String(surah.number) }));
}

export async function generateMetadata({ params }: SurahPageProps): Promise<Metadata> {
  const { number: rawNumber } = await params;
  const number = parseSurahNumber(rawNumber);
  if (!number) return { title: "السورة غير موجودة", robots: { index: false, follow: true } };

  const surah = (await getSurahList()).find((item) => item.number === number);
  if (!surah) return { title: "السورة غير موجودة", robots: { index: false, follow: true } };

  const title = `${surah.name} - القرآن الكريم`;
  const description = `اقرأ ${surah.name} كاملةً مع نص الآيات وترقيمها. عدد الآيات: ${surah.numberOfAyahs}.`;
  const canonicalPath = `/surah/${number}`;
  const siteUrl = getPublicSiteUrl();
  const canonicalUrl = siteUrl ? new URL(canonicalPath, siteUrl) : undefined;

  return {
    title,
    description,
    alternates: canonicalUrl ? { canonical: canonicalUrl } : undefined,
    openGraph: {
      title,
      description,
      type: "article",
      locale: "ar_AR",
      siteName: "Quran Lite",
      url: canonicalUrl,
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export default async function SurahPage({ params }: SurahPageProps) {
  const { number: rawNumber } = await params;
  const number = parseSurahNumber(rawNumber);
  if (!number) notFound();

  const surah = await getSurahEdition(number);
  if (!surah) notFound();

  const previousNumber = number > 1 ? number - 1 : null;
  const nextNumber = number < 114 ? number + 1 : null;

  return (
    <main className="surah-seo-page" dir="rtl" lang="ar">
      <nav className="surah-breadcrumbs" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <span aria-hidden="true">/</span>
        <Link href="/surah">فهرس السور</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{surah.name}</span>
      </nav>

      <article className="surah-seo-article">
        <header className="surah-seo-header">
          <p className="surah-seo-kicker">القرآن الكريم</p>
          <h1>{surah.name}</h1>
          <p className="surah-seo-details">
            السورة رقم {surah.number} · {surah.numberOfAyahs} آيات ·
            {surah.revelationType === "Meccan" ? " مكية" : " مدنية"}
          </p>
          <p className="surah-seo-translation">
            {surah.englishName} — {surah.englishNameTranslation}
          </p>
          <p className="surah-seo-reader-link">
            <Link href={`/?surah=${number}`}>فتح السورة في القارئ التفاعلي</Link>
          </p>
        </header>

        <ol className="surah-seo-ayah-list" aria-label={`آيات ${surah.name}`}>
          {surah.ayahs.map((ayah) => (
            <li className="surah-seo-ayah" id={`ayah-${ayah.numberInSurah}`} key={ayah.numberInSurah}>
              <span className="surah-seo-ayah-text" lang="ar" dir="rtl">{ayah.text}</span>
              <span className="surah-seo-ayah-number" aria-label={`الآية ${ayah.numberInSurah}`}>
                {toArabicIndicDigits(ayah.numberInSurah)}
              </span>
            </li>
          ))}
        </ol>

        <nav className="surah-seo-pagination" aria-label="التنقل بين السور">
          {previousNumber ? (
            <Link href={`/surah/${previousNumber}`} rel="prev">السورة السابقة</Link>
          ) : <span aria-disabled="true">السورة السابقة</span>}
          <Link href="/surah">فهرس السور</Link>
          {nextNumber ? (
            <Link href={`/surah/${nextNumber}`} rel="next">السورة التالية</Link>
          ) : <span aria-disabled="true">السورة التالية</span>}
        </nav>
      </article>
    </main>
  );
}
