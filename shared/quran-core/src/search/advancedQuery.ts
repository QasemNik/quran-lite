export type AdvancedMode = "phrase" | "all" | "any";
export type AdvancedMatch = "word" | "letters";
export type AdvancedScope = "all" | "current" | "surah" | "combined";

export interface AdvancedQuery {
  mode: AdvancedMode;
  match: AdvancedMatch;
  scope: AdvancedScope;
  currentSurah: number;
  currentFromAyah: number | null;
  currentToAyah: number | null;
  surahFrom: number | null;
  surahTo: number | null;
  surahFromAyah: number | null;
  surahToAyah: number | null;
  applyAyahRangeToAllSurahs: boolean;
  juzFrom: number | null;
  juzTo: number | null;
  hizbFrom: number | null;
  hizbTo: number | null;
  includeTerms: string[];
  excludeTerms: string[];
}

export function defaultAdvancedQuery(currentSurah: number): AdvancedQuery {
  return {
    mode: "phrase",
    match: "word",
    scope: "all",
    currentSurah,
    currentFromAyah: null,
    currentToAyah: null,
    surahFrom: null,
    surahTo: null,
    surahFromAyah: null,
    surahToAyah: null,
    applyAyahRangeToAllSurahs: false,
    juzFrom: null,
    juzTo: null,
    hizbFrom: null,
    hizbTo: null,
    includeTerms: [],
    excludeTerms: [],
  };
}

