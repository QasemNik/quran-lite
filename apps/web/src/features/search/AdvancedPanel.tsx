import { useState } from "react";
import {
  defaultAdvancedQuery,
  type AdvancedQuery,
} from "@core/search/advancedQuery";
import type { SurahMeta } from "@core/types";
import { EntityCombobox } from "@/components/entity-combobox";
import { Button } from "@/components/ui/button";
import { ErrorAlert } from "@/components/error-alert";
import { describeError, type MeaningfulError } from "@/lib/errorMessages";
import { EMPTY_OPTION, HIZB_OPTIONS, JUZ_OPTIONS, surahOptions } from "@/lib/pickerOptions";
import { runWebAdvancedSearch } from "@/lib/advancedSearch";
import type { AyahSearchResult } from "@/lib/search";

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
  const [error, setError] = useState<MeaningfulError | null>(null);
  const [busy, setBusy] = useState(false);
  const surahChoices = [EMPTY_OPTION, ...surahOptions(surahs)];
  const juzChoices = [EMPTY_OPTION, ...JUZ_OPTIONS];
  const hizbChoices = [EMPTY_OPTION, ...HIZB_OPTIONS];

  const update = (patch: Partial<AdvancedQuery>) => setQuery((current) => ({ ...current, ...patch }));
  const number = (value: string): number | null => {
    const parsed = Number(value);
    return value.trim() && Number.isInteger(parsed) ? parsed : null;
  };

  const run = async () => {
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      const found = await runWebAdvancedSearch(query, { include, exclude });
      setResults(found);
      setMessage(found.length === 0 ? "لم يتم العثور على نتائج" : `${found.length} نتيجة`);
    } catch (reason) {
      console.error("Advanced search failed:", reason);
      setResults([]);
      setError(describeError("search"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card" aria-label="البحث المتقدم">
      <h2 className="section-title">البحث المتقدم</h2>
      <div className="form-grid">
        <label className="setting">
          <span>النمط</span>
          <select
            value={query.mode}
            onChange={(event) => update({ mode: event.target.value as AdvancedQuery["mode"] })}
          >
            <option value="phrase">عبارة</option>
            <option value="all">جميع الكلمات</option>
            <option value="any">أي كلمة</option>
          </select>
        </label>
        <label className="setting">
          <span>المطابقة</span>
          <select
            value={query.match}
            onChange={(event) => update({ match: event.target.value as AdvancedQuery["match"] })}
          >
            <option value="word">كلمة كاملة</option>
            <option value="letters">حروف</option>
          </select>
        </label>
        <label className="setting">
          <span>النطاق</span>
          <select
            value={query.scope}
            onChange={(event) => update({ scope: event.target.value as AdvancedQuery["scope"] })}
          >
            <option value="all">جميع القرآن</option>
            <option value="current">السورة الحالية</option>
            <option value="surah">نطاق السور</option>
            <option value="combined">مجمع (جزء/حزب)</option>
          </select>
        </label>
        <label className="setting">
          <span>كلمات البحث</span>
          <textarea
            className="search-input"
            value={include}
            onChange={(event) => setInclude(event.target.value)}
            rows={2}
            placeholder="كلمة في كل سطر"
          />
        </label>
        <label className="setting">
          <span>كلمات مستثناة</span>
          <textarea
            className="search-input"
            value={exclude}
            onChange={(event) => setExclude(event.target.value)}
            rows={2}
            placeholder="اختياري"
          />
        </label>

        {query.scope === "current" ? (
          <div className="setting">
            <span>الآية من / إلى</span>
            <input
              className="search-input"
              inputMode="numeric"
              onChange={(event) => update({ currentFromAyah: number(event.target.value) })}
              placeholder="من"
            />
            <input
              className="search-input"
              inputMode="numeric"
              onChange={(event) => update({ currentToAyah: number(event.target.value) })}
              placeholder="إلى"
            />
          </div>
        ) : null}

        {query.scope === "surah" || query.scope === "combined" ? (
          <div className="setting">
            <span>السورة من / إلى</span>
            <EntityCombobox options={surahChoices} value={String(query.surahFrom ?? "")}
              onValueChange={value => update({ surahFrom: number(value) })} label="السورة من" placeholder="الكل"
              className="w-[min(220px,45vw)]" />
            <EntityCombobox options={surahChoices} value={String(query.surahTo ?? "")}
              onValueChange={value => update({ surahTo: number(value) })} label="السورة إلى" placeholder="الكل"
              className="w-[min(220px,45vw)]" />
          </div>
        ) : null}

        {query.scope === "combined" ? (
          <div className="setting">
            <span>الجزء والحزب</span>
            <EntityCombobox options={juzChoices} value={String(query.juzFrom ?? "")}
              onValueChange={value => update({ juzFrom: number(value) })} label="الجزء من" placeholder="الجزء من"
              className="w-[min(180px,40vw)]" />
            <EntityCombobox options={juzChoices} value={String(query.juzTo ?? "")}
              onValueChange={value => update({ juzTo: number(value) })} label="الجزء إلى" placeholder="الجزء إلى"
              className="w-[min(180px,40vw)]" />
            <EntityCombobox options={hizbChoices} value={String(query.hizbFrom ?? "")}
              onValueChange={value => update({ hizbFrom: number(value) })} label="الحزب من" placeholder="الحزب من"
              className="w-[min(180px,40vw)]" />
            <EntityCombobox options={hizbChoices} value={String(query.hizbTo ?? "")}
              onValueChange={value => update({ hizbTo: number(value) })} label="الحزب إلى" placeholder="الحزب إلى"
              className="w-[min(180px,40vw)]" />
          </div>
        ) : null}

        <Button onClick={() => void run()} disabled={busy}>{busy ? "..." : "تنفيذ"}</Button>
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
