import type { QuranFontId, QuranScriptId } from '@/types/quran';

export interface QuranFontOption {
  id: QuranFontId;
  name: string;
  hint: string;
  preview: string;
  fontFamily: string;
}

/** Must match the previous default (.font-quran) so existing installs look unchanged. */
export const DEFAULT_QURAN_FONT_ID: QuranFontId = 'kfgqpc-hafs';

export const QURAN_FONTS: QuranFontOption[] = [
  {
    id: 'kfgqpc-hafs',
    name: 'KFGQPCUthmanic HAFS',
    hint: 'الخط الافتراضي',
    preview: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    fontFamily: "'KFGQPC Uthmanic Script HAFS'",
  },
  {
    id: 'amiri',
    name: 'Amiri',
    hint: 'خط أميري',
    preview: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    fontFamily: "'Amiri'",
  },
  {
    id: 'amiri-quran',
    name: 'KFGQPCUthmanic naskh',
    hint: 'خط نسخ',
    preview: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    fontFamily: "'Scheherazade New'",
  },
  {
    id: 'scheherazade',
    name: 'Scheherazade',
    hint: 'خط نسخي مفتوح المصدر',
    preview: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    fontFamily: "'Scheherazade New'",
  },
];

const FONT_IDS = new Set<string>(QURAN_FONTS.map((font) => font.id));

export function isQuranFontId(value: unknown): value is QuranFontId {
  return typeof value === 'string' && FONT_IDS.has(value);
}

export function getQuranFontOption(id: QuranFontId): QuranFontOption {
  return QURAN_FONTS.find((font) => font.id === id) ?? QURAN_FONTS[0];
}

/** Migrate removed/legacy ids to the closest available option. */
export function normalizeQuranFontId(value: unknown): QuranFontId | null {
  if (value === 'kfgqpc-naskh') return 'amiri-quran';
  return isQuranFontId(value) ? value : null;
}

/** The selected font applies to Quran text only. */
export function getQuranFontFamily(id: QuranFontId, scriptId: QuranScriptId): string {
  void scriptId;
  return getQuranFontOption(id).fontFamily;
}
