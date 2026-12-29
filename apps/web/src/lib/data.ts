import type { ScriptTexts, SurahEdition, SurahMeta } from "@core/types";

const DATA_URL = "/data/";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSurahMeta(value: unknown, expectedNumber: number): value is SurahMeta {
  return isRecord(value) &&
    value.number === expectedNumber &&
    typeof value.name === "string" &&
    typeof value.englishName === "string" &&
    typeof value.englishNameTranslation === "string" &&
    Number.isInteger(value.numberOfAyahs) &&
    Number(value.numberOfAyahs) >= 1 &&
    Number(value.numberOfAyahs) <= 286 &&
    typeof value.revelationType === "string";
}

function isSurahEdition(value: unknown, expectedNumber: number): value is SurahEdition {
  if (!isRecord(value) || value.number !== expectedNumber ||
    typeof value.name !== "string" || typeof value.englishName !== "string" ||
    (value.bismillah !== undefined && typeof value.bismillah !== "string") ||
    !Number.isInteger(value.numberOfAyahs) || !Array.isArray(value.ayahs) ||
    value.ayahs.length !== value.numberOfAyahs
  ) return false;

  return value.ayahs.every((ayah, index) =>
    isRecord(ayah) &&
    ayah.numberInSurah === index + 1 &&
    typeof ayah.text === "string" &&
    Number.isInteger(ayah.page) &&
    Number.isInteger(ayah.juz) &&
    Number.isInteger(ayah.hizbQuarter)
  );
}

export interface PageEntry {
  page: number;
  surah: number;
  ayah: number;
}

function isPageEntry(value: unknown): value is PageEntry {
  return isRecord(value) &&
    Number.isInteger(value.page) && Number(value.page) >= 1 && Number(value.page) <= 604 &&
    Number.isInteger(value.surah) && Number(value.surah) >= 1 && Number(value.surah) <= 114 &&
    Number.isInteger(value.ayah) && Number(value.ayah) >= 1;
}

let surahListPromise: Promise<SurahMeta[]> | null = null;
const surahCache = new Map<number, Promise<SurahEdition[]>>();

export function fetchSurahList(): Promise<SurahMeta[]> {
  if (!surahListPromise) {
    surahListPromise = fetch(`${DATA_URL}surahs.json`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`Failed to load surah list (${response.status})`);
        const data: unknown = await response.json();
        if (!Array.isArray(data) || data.length !== 114 ||
          !data.every((item, index) => isSurahMeta(item, index + 1))
        ) throw new Error("Invalid surah catalogue");
        return data as SurahMeta[];
      })
      .catch((error: unknown) => {
        surahListPromise = null;
        throw error;
      });
  }
  return surahListPromise;
}

export function fetchSurah(surahNumber: number): Promise<SurahEdition[]> {
  if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) {
    throw new RangeError(`Invalid surah number: ${surahNumber}`);
  }
  let request = surahCache.get(surahNumber);
  if (!request) {
    request = fetch(`${DATA_URL}surah_${String(surahNumber).padStart(3, "0")}.json`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`Failed to load surah (${response.status})`);
        const data: unknown = await response.json();
        if (!Array.isArray(data) || data.length !== 1 || !isSurahEdition(data[0], surahNumber)) {
          throw new Error("Invalid surah data");
        }
        return data as SurahEdition[];
      })
      .catch((error: unknown) => {
        surahCache.delete(surahNumber);
        throw error;
      });
    surahCache.set(surahNumber, request);
  }
  return request;
}

let searchIndexPromise: Promise<string[][]> | null = null;
let pageMapPromise: Promise<PageEntry[]> | null = null;
const scriptCache = new Map<string, Promise<ScriptTexts>>();

/** Loads the generated mapping from mushaf page number to its first ayah. */
export function fetchPageMap(): Promise<PageEntry[]> {
  if (!pageMapPromise) {
    pageMapPromise = fetch(`${DATA_URL}page-map.json`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`Failed to load page map (${response.status})`);
        const data: unknown = await response.json();
        if (!Array.isArray(data) || data.length !== 604 ||
          !data.every((entry, index) => isPageEntry(entry) && entry.page === index + 1)
        ) throw new Error("Invalid page map");
        return data as PageEntry[];
      })
      .catch((error: unknown) => {
        pageMapPromise = null;
        throw error;
      });
  }
  return pageMapPromise;
}

const ALLOWED_SCRIPT_IDS = new Set(["simple-plain", "simple-min", "uthmani", "uthmani-min"]);

/** Loads a canonical Quran script edition verbatim from the shared dataset. */
export function fetchScript(scriptId: string): Promise<ScriptTexts> {
  if (!ALLOWED_SCRIPT_IDS.has(scriptId)) {
    throw new RangeError(`Unsupported Quran script: ${scriptId}`);
  }
  let request = scriptCache.get(scriptId);
  if (!request) {
    request = fetch(`${DATA_URL}scripts/${scriptId}.json`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`Failed to load script (${response.status})`);
        const data: unknown = await response.json();
        if (!isRecord(data) || typeof data.bismillah !== "string" ||
          !Array.isArray(data.surahs) || data.surahs.length !== 114 ||
          !data.surahs.every((surah) => Array.isArray(surah) && surah.every((text) => typeof text === "string"))
        ) throw new Error("Invalid script data");
        return data as unknown as ScriptTexts;
      })
      .catch((error: unknown) => {
        scriptCache.delete(scriptId);
        throw error;
      });
    scriptCache.set(scriptId, request);
  }
  return request;
}

/** Loads the canonical text-only index used by ordinary Quran search. */
export function fetchSearchIndex(): Promise<string[][]> {
  if (!searchIndexPromise) {
    searchIndexPromise = fetch(`${DATA_URL}search-index.json`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`Failed to load search index (${response.status})`);
        const data: unknown = await response.json();
        if (!Array.isArray(data) || data.length !== 114 || !data.every((surah) =>
          Array.isArray(surah) && surah.every((text) => typeof text === "string")
        )) throw new Error("Invalid search index");
        return data as string[][];
      })
      .catch((error: unknown) => {
        searchIndexPromise = null;
        throw error;
      });
  }
  return searchIndexPromise;
}
