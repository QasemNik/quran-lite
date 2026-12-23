import type { SurahMeta } from "../types.ts";
import { normalizeSearch, toAsciiDigits } from "./normalize.ts";

export interface SurahNameMatch {
  surahNumber: number;
  surah: SurahMeta;
  field: "number" | "name" | "englishName" | "translation";
}

export function searchSurahNames(surahs: SurahMeta[], query: string): SurahNameMatch[] {
  const raw = toAsciiDigits(query.trim());
  if (!raw) return [];
  const numeric = /^\d+$/.test(raw) ? Number(raw) : null;
  const q = normalizeSearch(raw);
  const latin = raw.toLowerCase().trim();

  const results: SurahNameMatch[] = [];
  for (const surah of surahs) {
    if (numeric !== null && surah.number === numeric) {
      results.push({ surahNumber: surah.number, surah, field: "number" });
      continue;
    }
    if (q && normalizeSearch(surah.name).includes(q)) {
      results.push({ surahNumber: surah.number, surah, field: "name" });
    } else if (latin && surah.englishName.toLowerCase().includes(latin)) {
      results.push({ surahNumber: surah.number, surah, field: "englishName" });
    } else if (q && normalizeSearch(surah.englishNameTranslation).includes(q)) {
      results.push({ surahNumber: surah.number, surah, field: "translation" });
    }
  }
  return results;
}

