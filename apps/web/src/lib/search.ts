import { compactSearchText } from "@core/search/normalize";
import { fetchSearchIndex, fetchSurahList } from "@/lib/data";

export interface AyahSearchResult {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  text: string;
}

interface IndexedAyah extends AyahSearchResult {
  compact: string;
  words: string[];
}

let indexPromise: Promise<IndexedAyah[]> | null = null;

async function loadIndex(): Promise<IndexedAyah[]> {
  if (!indexPromise) {
    const pending = Promise.all([fetchSearchIndex(), fetchSurahList()]).then(([textsBySurah, surahs]) => {
      if (textsBySurah.length !== 114 || surahs.length !== 114 ||
        textsBySurah.some((texts, index) => texts.length !== surahs[index]?.numberOfAyahs)
      ) {
        throw new Error("Canonical Quran search index has an invalid shape");
      }

      return textsBySurah.flatMap((texts, surahIndex) => {
        const surah = surahs[surahIndex];
        return texts.map((text, ayahIndex) => {
          const compact = compactSearchText(text);
          return {
            surahNumber: surah.number,
            surahName: surah.name,
            ayahNumber: ayahIndex + 1,
            text,
            compact,
            words: compact.split(" ").filter(Boolean),
          };
        });
      });
    });

    indexPromise = pending;
    void pending.catch(() => {
      // A transient network failure must not permanently poison the module cache.
      if (indexPromise === pending) indexPromise = null;
    });
  }

  return indexPromise;
}

export async function searchAyahs(query: string, limit = 40): Promise<AyahSearchResult[]> {
  if (typeof query !== "string" || query.length > 200) return [];
  const needle = compactSearchText(query);
  if (!needle) return [];
  const safeLimit = Number.isInteger(limit) ? Math.min(200, Math.max(1, limit)) : 40;
  const index = await loadIndex();
  const scored: { ayah: IndexedAyah; score: number }[] = [];

  for (const ayah of index) {
    if (needle.includes(" ")) {
      if (!ayah.compact.includes(needle)) continue;
      scored.push({ ayah, score: 100 });
    } else {
      const exact = ayah.words.includes(needle);
      const partial = ayah.compact.includes(needle);
      if (!exact && !partial) continue;
      scored.push({ ayah, score: exact ? 100 : 50 });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.ayah.surahNumber - b.ayah.surahNumber || a.ayah.ayahNumber - b.ayah.ayahNumber);
  return scored.slice(0, safeLimit).map(({ ayah }) => ({
    surahNumber: ayah.surahNumber,
    surahName: ayah.surahName,
    ayahNumber: ayah.ayahNumber,
    text: ayah.text,
  }));
}
