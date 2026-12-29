import { useState } from "react";
import { parseReference } from "@core/search/searchHelp";
import { filterSurahs } from "@core/search/surahSearch";
import type { SurahMeta } from "@core/types";
import { Button } from "@/components/ui/button";
import { ErrorAlert } from "@/components/error-alert";
import { describeError, type MeaningfulError } from "@/lib/errorMessages";
import { searchAyahs, type AyahSearchResult } from "@/lib/search";

interface SearchPanelProps {
  surahs: SurahMeta[];
  activeSurah: number;
  onNavigate: (surahNumber: number, ayahNumber?: number) => void;
}

export function SearchPanel({ surahs, activeSurah, onNavigate }: SearchPanelProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AyahSearchResult[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<MeaningfulError | null>(null);
  const [busy, setBusy] = useState(false);

  const runSearch = async () => {
    setError(null);
    const reference = parseReference(query, surahs, activeSurah);
    if (reference?.ayah) {
      onNavigate(reference.ayah.surah, reference.ayah.ayah);
      setMessage(`الانتقال إلى ${reference.ayah.surah}:${reference.ayah.ayah}`);
      setResults([]);
      return;
    }
    if (reference?.surah && !reference.ayah) {
      onNavigate(reference.surah);
      setMessage(`الانتقال إلى السورة ${reference.surah}`);
      setResults([]);
      return;
    }
    if (reference?.warning) {
      setError({
        title: "المرجع غير صالح",
        description: "تحقّق من صيغة المرجع (مثل 2:10) أو من اسم السورة، ثم أعد المحاولة.",
      });
      setMessage(null);
      setResults([]);
      return;
    }

    const surahMatches = filterSurahs(surahs, query);
    if (surahMatches.length > 0 && surahMatches.length <= 5) {
      setMessage("تم العثور على سورة");
    } else {
      setMessage(null);
    }

    setBusy(true);
    try {
      setResults(await searchAyahs(query));
    } catch (reason) {
      console.error("Search failed:", reason);
      setError(describeError("search"));
      setMessage(null);
      setResults([]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card" aria-label="البحث">
      <h2 className="section-title">البحث</h2>
      <div className="search-row">
        <input
          className="search-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") void runSearch();
          }}
          placeholder="نص الآية أو اسم السورة أو المرجع (مثال: 2:10)"
          aria-label="البحث في القرآن"
        />
        <Button onClick={() => void runSearch()} disabled={busy}>{busy ? "..." : "بحث"}</Button>
      </div>
      {error ? <ErrorAlert error={error} className="my-3" /> : null}
      {message ? <p className="hint">{message}</p> : null}
      <div className="result-list">
        {results.map((result) => (
          <Button variant="ghost"
            className="result-item"
            type="button"
            key={`${result.surahNumber}:${result.ayahNumber}`}
            onClick={() => onNavigate(result.surahNumber, result.ayahNumber)}
          >
            <div className="result-head">
              <span>{result.surahName || `السورة ${result.surahNumber}`}</span>
              <span>{result.ayahNumber}</span>
            </div>
            <div className="ayah-text" style={{ fontSize: "1.1rem" }}>{result.text}</div>
          </Button>
        ))}
      </div>
    </section>
  );
}
