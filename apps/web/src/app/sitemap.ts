import type { MetadataRoute } from "next";
import { getSurahList } from "@/lib/surah-seo-data";
import { getPublicSiteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getPublicSiteUrl();
  // Without a configured public origin, emitting localhost or a fake canonical URL
  // would be harmful. Set NEXT_PUBLIC_SITE_URL before production deployment.
  if (!siteUrl) return [];

  const surahs = await getSurahList();
  return [
    { url: new URL("/", siteUrl).toString() },
    { url: new URL("/surah", siteUrl).toString() },
    ...surahs.map((surah) => ({
      url: new URL(`/surah/${surah.number}`, siteUrl).toString(),
    })),
  ];
}
