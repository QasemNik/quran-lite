import type { SurahEdition, SurahMeta } from "@core/types";

const DATA_URL = `${import.meta.env.BASE_URL}data/`;

let surahListPromise: Promise<SurahMeta[]> | null = null;
const surahCache = new Map<number, Promise<SurahEdition[]>>();

export function fetchSurahList(): Promise<SurahMeta[]> {
  if (!surahListPromise) {
    surahListPromise = fetch(`${DATA_URL}surahs.json`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`Failed to load surah list (${response.status})`);
        const data: unknown = await response.json();
        if (!Array.isArray(data) || data.length !== 114) throw new Error("Invalid surah catalogue");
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
        if (!Array.isArray(data) || !data[0] || !Array.isArray(data[0].ayahs)) {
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

let searchIndexPromise: Promise<string[]> | null = null;

export function fetchSearchIndex(): Promise<string[]> {
  if (!searchIndexPromise) {
    searchIndexPromise = fetch(`${DATA_URL}search-index.json`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`Failed to load search index (${response.status})`);
        const data: unknown = await response.json();
        if (!Array.isArray(data)) throw new Error("Invalid search index");
        return data as string[];
      })
      .catch((error: unknown) => {
        searchIndexPromise = null;
        throw error;
      });
  }
  return searchIndexPromise;
}
