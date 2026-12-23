import { useEffect, useState } from "react";
import type { SurahEdition, SurahMeta } from "@core/types";
import { fetchSurah } from "../../lib/data";

interface ReaderViewProps {
  surahs: SurahMeta[];
  activeSurah: number;
  fontSize: number;
  onCopy: (text: string) => void;
}

export function ReaderView({ surahs, activeSurah, fontSize, onCopy }: ReaderViewProps) {
  const [edition, setEdition] = useState<SurahEdition | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setEdition(null);
    setError(null);
    fetchSurah(activeSurah)
      .then((data) => {
        if (alive) setEdition(data[0] ?? null);
      })
      .catch((reason: unknown) => {
        if (alive) setError(reason instanceof Error ? reason.message : "Failed to load surah");
      });
    return () => {
      alive = false;
    };
  }, [activeSurah]);

  const meta = surahs[activeSurah - 1];

  return (
    <section className="card" aria-label="Quran reader">
      <h2 className="section-title">
        {meta?.name || meta?.englishName || `سوره ${activeSurah}`}
      </h2>
      {edition?.bismillah ? <div className="ayah-text">{edition.bismillah}</div> : null}
      {error ? <div className="error" role="alert">{error}</div> : null}
      {!edition && !error ? <div className="loading">در حال بارگذاری…</div> : null}
      <div>
        {edition?.ayahs.map((ayah) => (
          <div className="ayah-row" key={ayah.number}>
            <span className="ayah-number">{ayah.numberInSurah}</span>
            <div className="ayah-text" style={{ fontSize: `${fontSize}px` }}>{ayah.text}</div>
            <button
              className="ayah-copy"
              type="button"
              onClick={() => onCopy(ayah.text)}
              aria-label={`کپی آیه ${ayah.numberInSurah}`}
            >
              کپی
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
