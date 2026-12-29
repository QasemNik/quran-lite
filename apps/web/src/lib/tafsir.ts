/**
 * Arabic tafsir catalogue and lazy loader for bundled Tanzil.net text packs.
 * Source text is kept verbatim in UTF-8 and indexed by surah:ayah.
 */
export type TafsirSourceId = "muyassar" | "jalalayn";

export interface TafsirSource {
  id: TafsirSourceId;
  name: string;
  translator: string;
  source: string;
  file: string;
  language: "ar";
  status: "available";
}

export const TAFSIR_SOURCES: readonly TafsirSource[] = [
  {
    id: "muyassar",
    name: "التفسير الميسّر",
    translator: "King Fahad Quran Complex",
    source: "Tanzil.net",
    file: "ar.muyassar.txt",
    language: "ar",
    status: "available",
  },
  {
    id: "jalalayn",
    name: "تفسير الجلالين",
    translator: "Jalal ad-Din al-Mahalli and Jalal ad-Din as-Suyuti",
    source: "Tanzil.net",
    file: "ar.jalalayn.txt",
    language: "ar",
    status: "available",
  },
];

/** Validates a combobox value before narrowing it to a bundled tafsir source id. */
export function isTafsirSourceId(value: string): value is TafsirSourceId {
  return TAFSIR_SOURCES.some((source) => source.id === value);
}

const TAFSIR_BASE = "/data/tafsir/";
const indexCache = new Map<TafsirSourceId, Promise<Map<string, string>>>();

/** Parses `surah|ayah|text` lines, ignoring Tanzil metadata comments. */
function parseTafsir(text: string): Map<string, string> {
  const entries = new Map<string, string>();
  for (const line of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const first = line.indexOf("|");
    if (first < 0) continue;
    const second = line.indexOf("|", first + 1);
    if (second < 0) continue;
    const surah = line.slice(0, first);
    const ayah = line.slice(first + 1, second);
    if (!/^\d+$/.test(surah) || !/^\d+$/.test(ayah)) continue;
    entries.set(`${surah}:${ayah}`, line.slice(second + 1).trim());
  }
  return entries;
}

function loadIndex(source: TafsirSource): Promise<Map<string, string>> {
  let pending = indexCache.get(source.id);
  if (!pending) {
    pending = fetch(`${TAFSIR_BASE}${source.file}`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`Failed to load tafsir (${response.status})`);
        return parseTafsir(await response.text());
      })
      .catch((error: unknown) => {
        indexCache.delete(source.id);
        throw error;
      });
    indexCache.set(source.id, pending);
  }
  return pending;
}

/** Returns the verbatim tafsir text for one ayah, or null when unavailable. */
export async function fetchTafsirText(
  sourceId: TafsirSourceId,
  surah: number,
  ayah: number,
): Promise<string | null> {
  const source = TAFSIR_SOURCES.find(candidate => candidate.id === sourceId);
  if (!source) return null;
  const index = await loadIndex(source);
  return index.get(`${surah}:${ayah}`) ?? null;
}
