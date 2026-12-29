import type { SurahMeta } from "@core/types";
import type { ComboboxOption } from "@/components/entity-combobox";

/** Combobox option lists for surah, juz, and hizb pickers (no fabricated data). */
export function surahOptions(surahs: readonly SurahMeta[]): ComboboxOption[] {
  return surahs.map((surah) => ({
    value: String(surah.number),
    label: `${surah.number} · ${surah.name}`,
  }));
}

export const JUZ_OPTIONS: ComboboxOption[] = Array.from({ length: 30 }, (_, index) => ({
  value: String(index + 1),
  label: `الجزء ${index + 1}`,
}));

export const HIZB_OPTIONS: ComboboxOption[] = Array.from({ length: 60 }, (_, index) => ({
  value: String(index + 1),
  label: `الحزب ${index + 1}`,
}));

export const EMPTY_OPTION: ComboboxOption = { value: "", label: "الكل" };
