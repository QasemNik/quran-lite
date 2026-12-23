import { compactSearchText } from "@core/search/normalize";
import { fetchSurah } from "./data";

export interface AyahSearchResult {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  text: string;
}

interface IndexedAyah {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  text: string;
  compact: string;
  words: string[];
}

let indexPromise: Promise<IndexedAyah[]> | null = null;

async function loadIndex(): Promise<IndexedAyah[]> {
  if (!indexPromise) {
    indexPromise = Promise.all(
      Array.from({ length: 114 }, (_, i) => fetchSurah(i + 1))
    ).then((surahs) =>
      surahs.flatMap((editions, index) => {
        const edition = editions[0];
        return edition.ayahs.map((ayah) => ({
          surahNumber: index + 1,
          surahName: edition.name,
          ayahNumber: ayah.numberInSurah,
          text: ayah.text,
          compact: compactSearchText(ayah.text),
          words: compactSearchText(ayah.text).split(" ").filter(Boolean),
        }));
      })
    );
  }
  return indexPromise;
}

export async function searchAyahs(query: string, limit = 40): Promise<AyahSearchResult[]> {
  const needle = compactSearchText(query);
  if (!needle) return [];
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
  return scored.slice(0, limit).map(({ ayah }) => ({
    surahNumber: ayah.surahNumber,
    surahName: ayah.surahName,
    ayahNumber: ayah.ayahNumber,
    text: ayah.text,
  }));
}

export async function getAyah(surahNumber: number, ayahNumber: number): Promise<AyahSearchResult | null> {
  const edition = await fetchSurah(surahNumber);
  const ayah = edition[0]?.ayahs.find((item) => item.numberInSurah === ayahNumber);
  if (!ayah) return null;
  return {
    surahNumber,
    surahName: edition[0].name,
    ayahNumber,
    text: ayah.text,
  };
}
