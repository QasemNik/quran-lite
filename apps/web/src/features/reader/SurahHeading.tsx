import type { SurahMeta } from "@core/types";

export function SurahHeading({ surah, activeSurah }: {
  surah?: SurahMeta;
  activeSurah: number;
}) {
  return (
    <header className="reader-heading">
      <p className="reader-kicker">القرآن الكريم</p>
      <h1>{surah?.name || `السورة ${activeSurah}`}</h1>
      {surah ? <p>{surah.englishName} · {surah.numberOfAyahs} آية</p> : null}
    </header>
  );
}
