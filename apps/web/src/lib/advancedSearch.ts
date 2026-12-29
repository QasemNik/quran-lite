import {
  compactAdvancedText,
  compactSearchText,
  normalizeAdvancedSearch,
  normalizeSearch,
} from "@core/search/normalize";
import type { AdvancedQuery } from "@core/search/advancedQuery";
import type { AyahSearchResult } from "@/lib/search";
import { fetchSurah } from "@/lib/data";

interface AdvancedAyah {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  text: string;
  compact: string;
  words: string[];
  plainCompact: string;
  plainWords: string[];
  juz: number;
  hizbQuarter: number;
}

let indexPromise: Promise<AdvancedAyah[]> | null = null;

async function loadIndex(): Promise<AdvancedAyah[]> {
  if (!indexPromise) {
    const pending = Promise.all(
      Array.from({ length: 114 }, (_, i) => fetchSurah(i + 1))
    ).then((surahs) =>
      surahs.flatMap((editions, index) => {
        const edition = editions[0];
        return edition.ayahs.map((ayah) => {
          const normalized = normalizeAdvancedSearch(ayah.text);
          const plain = normalizeSearch(ayah.text);
          return {
            surahNumber: index + 1,
            surahName: edition.name,
            ayahNumber: ayah.numberInSurah,
            text: ayah.text,
            compact: compactAdvancedText(ayah.text),
            words: normalized.split(" ").filter(Boolean),
            plainCompact: compactSearchText(ayah.text),
            plainWords: plain.split(" ").filter(Boolean),
            juz: ayah.juz,
            hizbQuarter: ayah.hizbQuarter,
          };
        });
      })
    );

    indexPromise = pending;
    void pending.catch(() => {
      // Allow the user to retry after transient data/network failures.
      if (indexPromise === pending) indexPromise = null;
    });
  }
  return indexPromise;
}

function clampedPair(
  from: number | null,
  to: number | null,
  min: number,
  max: number
): [number, number] {
  const clamp = (value: number) => Math.min(max, Math.max(min, value));
  let first = from === null ? min : clamp(from);
  let last = to === null ? max : clamp(to);
  if (first > last) [first, last] = [last, first];
  return [first, last];
}

function inScope(ayah: AdvancedAyah, query: AdvancedQuery): boolean {
  if (query.scope === "current") {
    if (ayah.surahNumber !== query.currentSurah) return false;
    const [first, last] = clampedPair(query.currentFromAyah, query.currentToAyah, 1, 999);
    return ayah.ayahNumber >= first && ayah.ayahNumber <= last;
  }

  if (query.scope === "surah") {
    const [from, to] = clampedPair(query.surahFrom, query.surahTo, 1, 114);
    if (ayah.surahNumber < from || ayah.surahNumber > to) return false;
    const [first, last] = clampedPair(query.surahFromAyah, query.surahToAyah, 1, 999);
    return ayah.ayahNumber >= first && ayah.ayahNumber <= last;
  }

  if (query.scope === "combined") {
    const [from, to] = clampedPair(query.surahFrom, query.surahTo, 1, 114);
    const [juzFrom, juzTo] = clampedPair(query.juzFrom, query.juzTo, 1, 30);
    const [hizbFrom, hizbTo] = clampedPair(query.hizbFrom, query.hizbTo, 1, 240);
    return (
      ayah.surahNumber >= from &&
      ayah.surahNumber <= to &&
      ayah.juz >= juzFrom &&
      ayah.juz <= juzTo &&
      ayah.hizbQuarter >= hizbFrom &&
      ayah.hizbQuarter <= hizbTo
    );
  }

  return true;
}

function matches(ayah: AdvancedAyah, term: string, match: AdvancedQuery["match"]): boolean {
  const strict = compactAdvancedText(term);
  const plain = compactSearchText(term);
  if (!strict && !plain) return false;
  if (match === "word") {
    return (
      (strict.length > 0 && ayah.words.includes(strict)) ||
      (plain.length > 0 && ayah.plainWords.includes(plain))
    );
  }
  return (
    (strict.length > 0 && ayah.compact.includes(strict)) ||
    (plain.length > 0 && ayah.plainCompact.includes(plain))
  );
}

function matchesPhrase(
  ayah: AdvancedAyah,
  phrase: string,
  match: AdvancedQuery["match"]
): boolean {
  const strict = match === "letters" ? compactAdvancedText(phrase) : normalizeAdvancedSearch(phrase);
  const plain = match === "letters" ? compactSearchText(phrase) : normalizeSearch(phrase);
  const strictText = match === "letters" ? ayah.compact : normalizeAdvancedSearch(ayah.text);
  const plainText = match === "letters" ? ayah.plainCompact : normalizeSearch(ayah.text);
  return (
    (strict.length > 0 && strictText.includes(strict)) ||
    (plain.length > 0 && plainText.includes(plain))
  );
}

function termsFrom(value: string): string[] {
  return value
    .split(/[\n،,؛;]+/)
    .map((term) => term.trim())
    .filter(Boolean);
}

export async function runWebAdvancedSearch(
  query: AdvancedQuery,
  fields: { include: string; exclude: string },
  limit = 80
): Promise<AyahSearchResult[]> {
  const include = termsFrom(fields.include);
  const exclude = termsFrom(fields.exclude);
  if (include.length === 0) return [];

  const index = await loadIndex();
  const results: AyahSearchResult[] = [];

  for (const ayah of index) {
    if (!inScope(ayah, query)) continue;
    const hits = include.filter((term) => matches(ayah, term, query.match));
    if (query.mode === "all" && hits.length !== include.length) continue;
    if (query.mode === "any" && hits.length === 0) continue;
    if (query.mode === "phrase" && !matchesPhrase(ayah, include.join(" "), query.match)) continue;
    if (exclude.some((term) => matches(ayah, term, query.match))) continue;
    results.push({
      surahNumber: ayah.surahNumber,
      surahName: ayah.surahName,
      ayahNumber: ayah.ayahNumber,
      text: ayah.text,
    });
    if (results.length >= limit) break;
  }

  return results;
}
