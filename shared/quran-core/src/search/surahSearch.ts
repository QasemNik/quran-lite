import type { SurahMeta } from "../types.ts";
import { normalizeSearch, toAsciiDigits } from "./normalize.ts";

export const DIGITS_ONLY = /^[\d\u0660-\u0669\u06F0-\u06F9]*$/;

export function parseJumpNumber(value: string): number | null {
  const ascii = toAsciiDigits(value.trim());
  return /^\d+$/.test(ascii) ? Number(ascii) : null;
}

export function matchesSurahQuery(surah: SurahMeta, query: string): boolean {
  const raw = toAsciiDigits(query.trim());
  if (/^\d+$/.test(raw)) return String(surah.number) === raw;
  const q = normalizeSearch(query);
  if (!q) return true;
  return (
    normalizeSearch(surah.name).includes(q) ||
    surah.englishName.toLowerCase().includes(query.toLowerCase().trim()) ||
    normalizeSearch(surah.englishNameTranslation).includes(q)
  );
}

export function filterSurahs(surahs: SurahMeta[], query: string): SurahMeta[] {
  if (!query.trim()) return surahs;
  const raw = toAsciiDigits(query.trim());
  if (/^\d+$/.test(raw)) return surahs.filter((surah) => String(surah.number) === raw);
  return surahs.filter((surah) => matchesSurahQuery(surah, query));
}

