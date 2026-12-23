import { useState } from "react";
import {
  defaultAdvancedQuery,
  type AdvancedQuery,
} from "@core/search/advancedQuery";
import type { SurahMeta } from "@core/types";
import { runWebAdvancedSearch } from "../../lib/advancedSearch";
import type { AyahSearchResult } from "../../lib/search";

interface AdvancedPanelProps {
  surahs: SurahMeta[];
  currentSurah: number;
  onNavigate: (surahNumber: number, ayahNumber?: number) => void;
}

export function AdvancedPanel({ surahs, currentSurah, onNavigate }: AdvancedPanelProps) {
  const [query, setQuery] = useState<AdvancedQuery>(() => defaultAdvancedQuery(currentSurah));
  const [include, setInclude] = useState("");
  const [exclude, setExclude] = useState("");
  const [results, setResults] = useState<AyahSearchResult[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const update = (patch: Partial<AdvancedQuery>) => setQuery((current) => ({ ...current, ...patch }));
  const number = (value: string): number | null => {
    const parsed = Number(value);
    return value.trim() && Number.isInteger(parsed) ? parsed : null;
  };

  const run = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const found = await runWebAdvancedSearch(query, { include, exclude });
      setResults(found);
      setMessage(found.length === 0 ? "نتیجه‌ای یافت نشد" : `${found.length} نتیجه`);
    } catch (reason) {
      setResults([]);
      setMessage(reason instanceof Error ? reason.message : "جستجو ناموفق بود");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card" aria-label="Advanced search">
      <h2 className="section-title">جستجوی پیشرفته</h2>
      <div className="form-grid">
        <label className="setting">
          <span>حالت</span>
          <select
            value={query.mode}
            onChange={(event) => update({ mode: event.target.value as AdvancedQuery["mode"] })}
          >
            <option value="phrase">عبارت</option>
            <option value="all">همه کلمات</option>
            <option value="any">هر کلمه</option>
          </select>
        </label>
        <label className="setting">
          <span>تطابق</span>
          <select
            value={query.match}
            onChange={(event) => update({ match: event.target.value as AdvancedQuery["match"] })}
          >
            <option value="word">کامل</option>
            <option value="letters">حروف</option>
          </select>
        </label>
        <label className="setting">
          <span>دامنه</span>
          <select
            value={query.scope}
            onChange={(event) => update({ scope: event.target.value as AdvancedQuery["scope"] })}
          >
            <option value="all">همه قرآن</option>
            <option value="current">سوره فعلی</option>
            <option value="surah">محدوده سوره</option>
            <option value="combined">ترکیبی (جزء/حزب)</option>
          </select>
        </label>
        <label className="setting">
          <span>کلمات مورد جستجو</span>
          <textarea
            className="search-input"
            value={include}
            onChange={(event) => setInclude(event.target.value)}
            rows={2}
            placeholder="هر کلمه در خط جداگانه"
          />
        </label>
        <label className="setting">
          <span>کلمات مستثنی</span>
          <textarea
            className="search-input"
            value={exclude}
            onChange={(event) => setExclude(event.target.value)}
            rows={2}
            placeholder="اختیاری"
          />
        </label>

        {query.scope === "current" ? (
          <div className="setting">
            <span>آیه از / تا</span>
            <input
              className="search-input"
              inputMode="numeric"
              onChange={(event) => update({ currentFromAyah: number(event.target.value) })}
              placeholder="از"
            />
            <input
              className="search-input"
              inputMode="numeric"
              onChange={(event) => update({ currentToAyah: number(event.target.value) })}
              placeholder="تا"
            />
          </div>
        ) : null}

        {query.scope === "surah" || query.scope === "combined" ? (
          <div className="setting">
            <span>سوره از / تا</span>
            <select
              value={query.surahFrom ?? ""}
              onChange={(event) => update({ surahFrom: number(event.target.value) })}
            >
              <option value="">همه</option>
              {surahs.map((surah) => (
                <option value={surah.number} key={surah.number}>{surah.number}. {surah.englishName}</option>
              ))}
            </select>
            <select
              value={query.surahTo ?? ""}
              onChange={(event) => update({ surahTo: number(event.target.value) })}
            >
              <option value="">همه</option>
              {surahs.map((surah) => (
                <option value={surah.number} key={surah.number}>{surah.number}. {surah.englishName}</option>
              ))}
            </select>
          </div>
        ) : null}

        {query.scope === "combined" ? (
          <div className="setting">
            <span>جزء و حزب</span>
            <input className="search-input" inputMode="numeric" placeholder="جزء از" onChange={(event) => update({ juzFrom: number(event.target.value) })} />
            <input className="search-input" inputMode="numeric" placeholder="جزء تا" onChange={(event) => update({ juzTo: number(event.target.value) })} />
            <input className="search-input" inputMode="numeric" placeholder="حزب از" onChange={(event) => update({ hizbFrom: number(event.target.value) })} />
            <input className="search-input" inputMode="numeric" placeholder="حزب تا" onChange={(event) => update({ hizbTo: number(event.target.value) })} />
          </div>
        ) : null}

        <button className="primary-button" type="button" onClick={() => void run()} disabled={busy}>
          {busy ? "…" : "جستجوی پیشرفته"}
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
