const ARABIC_INDIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/**
 * Converts Latin digits to Arabic-Indic digits for decorative Quranic ayah markers.
 * Kept separate from Quran text normalization so display text is never altered.
 */
export function toArabicIndicDigits(value: number): string {
  return String(value).replace(/[0-9]/g, (digit) => ARABIC_INDIC_DIGITS[Number(digit)]);
}
