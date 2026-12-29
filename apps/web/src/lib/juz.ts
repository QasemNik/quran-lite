/** Canonical start of each juz derived from the existing canonical ayah `juz` field. */
export const JUZ_STARTS: ReadonlyArray<{ juz: number; surah: number; ayah: number }> = [
  { juz: 1, surah: 1, ayah: 1 },
  { juz: 2, surah: 2, ayah: 142 },
  { juz: 3, surah: 2, ayah: 253 },
  { juz: 4, surah: 3, ayah: 93 },
  { juz: 5, surah: 4, ayah: 24 },
  { juz: 6, surah: 4, ayah: 148 },
  { juz: 7, surah: 5, ayah: 82 },
  { juz: 8, surah: 6, ayah: 111 },
  { juz: 9, surah: 7, ayah: 88 },
  { juz: 10, surah: 8, ayah: 41 },
  { juz: 11, surah: 9, ayah: 93 },
  { juz: 12, surah: 11, ayah: 6 },
  { juz: 13, surah: 12, ayah: 53 },
  { juz: 14, surah: 15, ayah: 1 },
  { juz: 15, surah: 17, ayah: 1 },
  { juz: 16, surah: 18, ayah: 75 },
  { juz: 17, surah: 21, ayah: 1 },
  { juz: 18, surah: 23, ayah: 1 },
  { juz: 19, surah: 25, ayah: 21 },
  { juz: 20, surah: 27, ayah: 56 },
  { juz: 21, surah: 29, ayah: 46 },
  { juz: 22, surah: 33, ayah: 31 },
  { juz: 23, surah: 36, ayah: 28 },
  { juz: 24, surah: 39, ayah: 32 },
  { juz: 25, surah: 41, ayah: 47 },
  { juz: 26, surah: 46, ayah: 1 },
  { juz: 27, surah: 51, ayah: 31 },
  { juz: 28, surah: 58, ayah: 1 },
  { juz: 29, surah: 67, ayah: 1 },
  { juz: 30, surah: 78, ayah: 1 },
];

/**
 * Returns the surahs contained in a juz with their exact ayah range.
 * Endings are resolved from canonical data when available; fallback uses the next juz start.
 */
export function getJuzSurahs(
  juz: number,
  surahs: Array<{ number: number; numberOfAyahs: number }>,
  endings: ReadonlyMap<number, { surah: number; ayah: number }> = new Map(),
) {
  const start = JUZ_STARTS[juz - 1];
  if (!start) return [];
  const next = JUZ_STARTS[juz];
  const end = endings.get(juz) ?? (next ? { surah: next.surah, ayah: next.ayah - 1 } : null);
  const entries: Array<{ surah: number; from: number; to: number; startsHere: boolean }> = [];

  for (let s = start.surah; s <= 114; s++) {
    if (end && (s > end.surah || (s === end.surah && end.ayah < 1))) break;
    const total = surahs[s - 1]?.numberOfAyahs || 0;
    const from = s === start.surah ? start.ayah : 1;
    const to = end && s === end.surah ? end.ayah : total || from;
    entries.push({ surah: s, from, to, startsHere: s === start.surah });
    if (end && s === end.surah) break;
  }
  return entries;
}
