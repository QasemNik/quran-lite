import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const webDirectory = path.resolve(scriptDirectory, "..");
const repositoryDirectory = path.resolve(webDirectory, "../..");
const canonicalDirectory = path.join(
  repositoryDirectory,
  "shared",
  "quran-data",
  "canonical",
  "data",
);
const publicDataDirectory = path.join(webDirectory, "public", "data");

async function readJson(filePath) {
  const contents = await readFile(filePath, "utf8");
  return JSON.parse(contents);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function main() {
  const surahCatalogue = await readJson(path.join(canonicalDirectory, "surahs.json"));
  assert(
    Array.isArray(surahCatalogue) && surahCatalogue.length === 114,
    "Canonical surah catalogue must contain exactly 114 surahs.",
  );

  const firstAyahByPage = new Map();
  let ayahCount = 0;

  for (let surahNumber = 1; surahNumber <= 114; surahNumber += 1) {
    const fileName = `surah_${String(surahNumber).padStart(3, "0")}.json`;
    const payload = await readJson(path.join(canonicalDirectory, fileName));

    assert(
      Array.isArray(payload) && payload.length === 1,
      `Invalid canonical data in ${fileName}.`,
    );

    const surah = payload[0];
    const expectedMeta = surahCatalogue[surahNumber - 1];
    assert(
      surah?.number === surahNumber &&
        expectedMeta?.number === surahNumber &&
        Array.isArray(surah.ayahs) &&
        surah.ayahs.length === expectedMeta.numberOfAyahs,
      `Surah metadata mismatch in ${fileName}.`,
    );

    for (let ayahIndex = 0; ayahIndex < surah.ayahs.length; ayahIndex += 1) {
      const ayah = surah.ayahs[ayahIndex];
      assert(
        Number.isInteger(ayah?.page) && ayah.page >= 1 && ayah.page <= 604 &&
          Number.isInteger(ayah?.numberInSurah) &&
          ayah.numberInSurah === ayahIndex + 1 &&
          typeof ayah.text === "string",
        `Invalid ayah metadata in ${fileName} at index ${ayahIndex}.`,
      );

      ayahCount += 1;
      if (!firstAyahByPage.has(ayah.page)) {
        firstAyahByPage.set(ayah.page, {
          page: ayah.page,
          surah: surahNumber,
          ayah: ayah.numberInSurah,
        });
      }
    }
  }

  const pageMap = [...firstAyahByPage.values()].sort((left, right) => left.page - right.page);
  assert(
    pageMap.length === 604 && pageMap.every((entry, index) => entry.page === index + 1),
    `Canonical page map must cover pages 1–604; found ${pageMap.length} pages.`,
  );

  await mkdir(publicDataDirectory, { recursive: true });
  // Copy canonical JSON verbatim. This does not alter canonical data or existing tafsir files.
  await cp(canonicalDirectory, publicDataDirectory, {
    recursive: true,
    force: true,
  });
  await writeFile(
    path.join(publicDataDirectory, "page-map.json"),
    `${JSON.stringify(pageMap, null, 2)}\n`,
    "utf8",
  );

  console.log(
    `Synced ${surahCatalogue.length} canonical surahs, ${ayahCount} ayahs, and ${pageMap.length} page-map entries.`,
  );
}

main().catch((error) => {
  console.error("Quran data sync failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
