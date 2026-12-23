import assert from "node:assert/strict";
import test from "node:test";
import { parseReference } from "../src/search/searchHelp.ts";
import { filterSurahs, matchesSurahQuery } from "../src/search/surahSearch.ts";
import type { SurahMeta } from "../src/types.ts";

const surahs: SurahMeta[] = [
  { number: 1, name: "الفاتحة", englishName: "Al-Faatiha", englishNameTranslation: "The Opening", numberOfAyahs: 7, revelationType: "Meccan" },
  { number: 2, name: "البقرة", englishName: "Al-Baqara", englishNameTranslation: "The Cow", numberOfAyahs: 286, revelationType: "Medinan" },
];

test("parses surah:ayah references", () => {
  assert.deepEqual(parseReference("2:12", surahs, 1), { ayah: { surah: 2, ayah: 12 } });
  assert.deepEqual(parseReference("البقرة 12", surahs, 1), { ayah: { surah: 2, ayah: 12 } });
});

test("warns for invalid ayah", () => {
  assert.deepEqual(parseReference("1:12", surahs, 1), {
    warning: { kind: "ayah", surah: 1, value: 12, max: 7 },
  });
});

test("filters surahs by name and number", () => {
  assert.deepEqual(filterSurahs(surahs, "2").map((surah) => surah.number), [2]);
  assert.equal(matchesSurahQuery(surahs[0], "Al-Faatiha"), true);
});
