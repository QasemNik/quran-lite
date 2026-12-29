import type { SurahMeta } from "@core/types";

export const FALLBACK_SURAHS: SurahMeta[] = Array.from({ length: 114 }, (_, i) => ({
  number: i + 1,
  name: `السورة ${i + 1}`,
  englishName: `Surah ${i + 1}`,
  englishNameTranslation: "",
  numberOfAyahs: 0,
  revelationType: "",
}));
