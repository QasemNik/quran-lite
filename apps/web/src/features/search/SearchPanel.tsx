import { useState } from "react";
import { parseReference } from "@core/search/searchHelp";
import { filterSurahs } from "@core/search/surahSearch";
import type { SurahMeta } from "@core/types";
import { searchAyahs, type AyahSearchResult } from "../../lib/search";

interface SearchPanelProps {
  surahs: SurahMeta[];
  activeSurah: number;
  onNavigate: (surahNumber: number, ayahNumber?: number) => void;
}

export function SearchPanel({ surahs, activeSurah, onNavigate }: SearchPanelProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AyahSearchResult[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const runSearch = async () => {
    const reference = parseReference(query, surahs, activeSurah);
    if (reference?.ayah) {
      onNavigate(reference.ayah.surah, reference.ayah.ayah);
      setMessage(`رفتن به ${reference.ayah.surah}:${reference.ayah.ayah}`);
      setResults([]);
      return;
    }
    if (reference?.surah && !reference.ayah) {
      onNavigate(reference.surah);
      setMessage(`رفتن به سوره ${reference.surah}`);
      setResults([]);
      return;
    }
    if (reference?.warning) {
      setMessage("مرجع معتبر نیست");
      setResults([]);
      return;
    }

    const surahMatches = filterSurahs(surahs, query);
    if (surahMatches.length > 0 && surahMatches.length <= 5) {
      setMessage("نتیجه سوره یافت شد");
    } else {
      setMessage(null);
    }

    setBusy(true);
    try {
      setResults(await searchAyahs(query));
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "جستجو ناموفق بود");
      setResults([]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card" aria-label="Search">
      <h2 className="section-title">جستجو</h2>
      <div className="search-row">
        <input
          className="search-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") void runSearch();
          }}
          placeholder="متن آیه، نام سوره یا مرجع (مثلاً ۲:۱۰)"
          aria-label="جستجو"
        />
        <button className="primary-button" type="button" onClick={() => void runSearch()} disabled={busy}>
          {busy ? "…" : "جستجو"}
        </button>
      </div>
      {message ? <p className="hint">{message}</p> : null}
      <div className="result-list">
        {results.map((result) => (
          <button
            className="result-item"
            type="button"
            key={`${result.surahNumber}:${result.ayahNumber}`}
            onClick={() => onNavigate(result.surahNumber, result.ayahNumber)}
          >
            <div className="result-head">
              <span>{result.surahName || `سوره ${result.surahNumber}`}</span>
              <span>{result.ayahNumber}</span>
            </div>
            <div className="ayah-text" style={{ fontSize: "1.1rem" }}>{result.text}</div>
          </button>
        ))}
      </div>
    </section>
  );
}
