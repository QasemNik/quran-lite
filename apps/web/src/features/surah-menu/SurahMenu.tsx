import { useMemo, useState } from "react";
import { filterSurahs } from "@core/search/surahSearch";
import type { SurahMeta } from "@core/types";

interface SurahMenuProps {
  surahs: SurahMeta[];
  activeSurah: number;
  onSelect: (surahNumber: number) => void;
}

export function SurahMenu({ surahs, activeSurah, onSelect }: SurahMenuProps) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => filterSurahs(surahs, query), [surahs, query]);

  return (
    <section className="card" aria-label="Surahs">
      <h2 className="section-title">سوره‌ها</h2>
      <div className="search-row">
        <input
          className="search-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="جستجوی سوره (نام یا شماره)"
          aria-label="جستجوی سوره"
        />
      </div>
      <p className="hint">{filtered.length} سوره</p>
      <div className="surah-grid">
        {filtered.map((surah) => (
          <button
            className={`surah-item${surah.number === activeSurah ? " active" : ""}`}
            type="button"
            key={surah.number}
            onClick={() => onSelect(surah.number)}
          >
            <span>{surah.name || surah.englishName}</span>
            <span className="hint">{surah.number}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
