import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { SurahEdition, SurahMeta } from "@core/types";

const runtime = globalThis as typeof globalThis & {
  process?: { cwd?: () => string };
};
const DATA_DIRECTORY = join(runtime.process?.cwd?.() ?? ".", "public", "data");

async function readJsonFile(fileName: string): Promise<unknown> {
  const filePath = join(DATA_DIRECTORY, fileName);
  const contents = await readFile(filePath, "utf8");
  return JSON.parse(contents) as unknown;
}

function isSurahMeta(value: unknown): value is SurahMeta {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return Number.isInteger(item.number) &&
    typeof item.name === "string" &&
    typeof item.englishName === "string" &&
    typeof item.englishNameTranslation === "string" &&
    Number.isInteger(item.numberOfAyahs) &&
    typeof item.revelationType === "string";
}

function isSurahEdition(value: unknown, expectedNumber: number): value is SurahEdition {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  if (
    item.number !== expectedNumber ||
    typeof item.name !== "string" ||
    typeof item.englishName !== "string" ||
    !Number.isInteger(item.numberOfAyahs) ||
    !Array.isArray(item.ayahs) ||
    item.ayahs.length !== item.numberOfAyahs
  ) return false;

  return item.ayahs.every((ayah: unknown, index: number) => {
    if (!ayah || typeof ayah !== "object") return false;
    const row = ayah as Record<string, unknown>;
    return row.numberInSurah === index + 1 && typeof row.text === "string";
  });
}

export async function getSurahList(): Promise<SurahMeta[]> {
  const value = await readJsonFile("surahs.json");
  if (!Array.isArray(value) || value.length !== 114 ||
    !value.every((item, index) => isSurahMeta(item) && item.number === index + 1)
  ) {
    throw new Error("Canonical surah catalog is missing or invalid. Run npm run sync:quran-data.");
  }
  return value;
}

export async function getSurahEdition(number: number): Promise<SurahEdition | null> {
  if (!Number.isInteger(number) || number < 1 || number > 114) return null;

  const fileName = `surah_${String(number).padStart(3, "0")}.json`;
  const value = await readJsonFile(fileName);
  const edition = Array.isArray(value) && value.length === 1 ? value[0] : null;
  if (!isSurahEdition(edition, number)) {
    throw new Error(`Canonical Quran data for surah ${number} is invalid.`);
  }
  return edition;
}
