export interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda: boolean;
}

export interface SurahEdition {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  bismillah?: string;
  ayahs: Ayah[];
  edition: {
    identifier: string;
    name: string;
    englishName: string;
    format: string;
    type: string;
    direction: string;
  };
}

export type QuranScriptId = 'simple' | 'simple-min' | 'simple-plain' | 'uthmani' | 'uthmani-min';

export interface QuranScriptOption {
  id: QuranScriptId;
  name: string;
  hint: string;
  preview: string;
}

export interface ScriptTexts {
  id: QuranScriptId;
  name: string;
  bismillah: string;
  surahs: string[][];
}

