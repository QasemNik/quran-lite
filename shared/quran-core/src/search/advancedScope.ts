export interface AyahScopeMetadata {
  juz: number[][];
  hizbQuarter: number[][];
}

export interface AyahLocation {
  surah: number;
  ayah: number;
  juz: number;
  hizbQuarter: number;
}

export function matchesAyahScope(
  location: AyahLocation,
  scope: { juzFrom: number | null; juzTo: number | null; hizbFrom: number | null; hizbTo: number | null }
): boolean {
  if (scope.juzFrom !== null && location.juz < scope.juzFrom) return false;
  if (scope.juzTo !== null && location.juz > scope.juzTo) return false;
  const hizb = Math.ceil(location.hizbQuarter / 4);
  if (scope.hizbFrom !== null && hizb < scope.hizbFrom) return false;
  if (scope.hizbTo !== null && hizb > scope.hizbTo) return false;
  return true;
}

