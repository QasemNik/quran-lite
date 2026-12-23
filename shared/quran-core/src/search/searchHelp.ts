import type { SurahMeta } from "../types.ts";
import { normalizeSearch, stripMarks, toAsciiDigits } from "./normalize.ts";
import { searchSurahNames } from "./surahNames.ts";

export type ReferenceWarning =
  | { kind: "surah"; value: number }
  | { kind: "ayah"; surah: number; value: number; max: number }
  | { kind: "number"; value: number; surah: number; max: number };

export interface AyahReference {
  surah: number;
  ayah: number;
}

export interface ReferenceLookup {
  surah?: number;
  ayah?: AyahReference;
  warning?: ReferenceWarning;
}

const PUNCTUATION = /[\s()\[\]{}'â€™"_ØŒ,.:Ø›\-/?\\]+/g;

export function parseReference(
  query: string,
  surahs: SurahMeta[],
  currentSurah: number
): ReferenceLookup | null {
  const q = toAsciiDigits(query).replace(PUNCTUATION, " ").trim();
  const ayahCount = (surah: number) => surahs[surah - 1]?.numberOfAyahs ?? 0;

  const bare = q.match(/^(\d{1,4})$/);
  if (bare) {
    const n = Number(bare[1]);
    const lookup: ReferenceLookup = {};
    if (n >= 1 && n <= surahs.length) lookup.surah = n;
    if (n >= 1 && n <= ayahCount(currentSurah)) lookup.ayah = { surah: currentSurah, ayah: n };
    if (!lookup.surah && !lookup.ayah) {
      lookup.warning = { kind: "number", value: n, surah: currentSurah, max: ayahCount(currentSurah) };
    }
    return lookup;
  }

  let surah = 0;
  let ayah = 0;
  const numbers = q.match(/^(\d{1,3})\s+(\d{1,4})$/);
  if (numbers) {
    surah = Number(numbers[1]);
    ayah = Number(numbers[2]);
  } else {
    const named = q.match(/^([^\d]+?)\s+(\d{1,4})$/);
    const found = named ? searchSurahNames(surahs, named[1])[0] : undefined;
    if (!named || !found) return null;
    surah = found.surahNumber;
    ayah = Number(named[2]);
  }

  if (surah < 1 || surah > surahs.length) return { warning: { kind: "surah", value: surah } };
  if (ayah < 1 || ayah > ayahCount(surah)) {
    return { warning: { kind: "ayah", surah, value: ayah, max: ayahCount(surah) } };
  }
  return { ayah: { surah, ayah } };
}

export interface Suggestion {
  text: string;
  normalized: string;
}

export function suggestQuery(
  query: string,
  surahs: SurahMeta[],
  searchIndex: string[]
): Suggestion | null {
  const normalizedQuery = normalizeSearch(query);
  if (!normalizedQuery || normalizedQuery.length < 3) return null;

  const candidates = new Map<string, number>();
  for (const surah of surahs) {
    const values = [surah.name, surah.englishName, surah.englishNameTranslation];
    for (const value of values) {
      const normalized = normalizeSearch(value);
      if (normalized && normalized !== normalizedQuery && normalized.includes(normalizedQuery)) {
        candidates.set(normalized, (candidates.get(normalized) ?? 0) + 1);
      }
    }
  }
  for (const text of searchIndex.slice(0, 4000)) {
    for (const word of text.split(/\s+/)) {
      const normalized = normalizeSearch(word);
      if (
        normalized.length >= 3 &&
        normalized !== normalizedQuery &&
        Math.abs(normalized.length - normalizedQuery.length) <= 2 &&
        normalized.includes(normalizedQuery.slice(0, -1))
      ) {
        candidates.set(normalized, (candidates.get(normalized) ?? 0) + 1);
      }
    }
  }

  let best: Suggestion | null = null;
  let bestScore = 0;
  for (const [normalized, score] of candidates) {
    if (score > bestScore) {
      bestScore = score;
      best = { text: stripMarks(normalized), normalized };
    }
  }
  return best;
}

