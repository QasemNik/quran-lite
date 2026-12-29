import { useMemo, useState } from "react";
import { filterSurahs } from "@core/search/surahSearch";
import type { SurahMeta } from "@core/types";
import { Button } from "@/components/ui/button";

interface SurahMenuProps {
  surahs: SurahMeta[];
  activeSurah: number;
  onSelect: (surahNumber: number) => void;
}

export function SurahMenu({ surahs, activeSurah, onSelect }: SurahMenuProps) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => filterSurahs(surahs, query), [surahs, query]);

  return (
    <section className="card" aria-label="فهرس السور">
      <h2 className="section-title">فهرس السور</h2>
      <div className="search-row">
        <input
          className="search-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="البحث عن السورة"
          aria-label="البحث عن سورة"
        />
      </div>
      <p className="hint">{filtered.length} سورة</p>
      <div className="surah-grid">
        {filtered.map((surah) => (
          <Button variant="ghost" className={`surah-item${surah.number === activeSurah ? " active" : ""}`} type="button" key={surah.number}
            onClick={() => onSelect(surah.number)}
          >
            <span>{surah.name}</span>
            <span className="hint">{surah.number}</span>
          </Button>
        ))}
      </div>
    </section>
  );
}
