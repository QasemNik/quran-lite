function isIgnorable(code: number): boolean {
  return (
    (code >= 0x0610 && code <= 0x061a) ||
    (code >= 0x064b && code <= 0x065f) ||
    code === 0x0670 ||
    (code >= 0x06d6 && code <= 0x06e0) ||
    (code >= 0x08d6 && code <= 0x08e1) ||
    code === 0x0640
  );
}

const ALWAYS_LETTER_MAP: Record<string, string> = {
  "\u06A9": "\u0643",
  "\u0624": "\u0648",
  "\u0629": "\u0647",
};

const ALEF_YAA_MAP: Record<string, string> = {
  "\u0622": "\u0627",
  "\u0623": "\u0627",
  "\u0625": "\u0627",
  "\u0671": "\u0627",
  "\u0672": "\u0627",
  "\u0673": "\u0627",
  "\u0649": "\u064A",
  "\u06CC": "\u064A",
  "\u0626": "\u064A",
  "\u06CD": "\u064A",
  "\u06D0": "\u064A",
};

export interface NormalizeOptions {
  normalizeAlefYaa?: boolean;
}

const LETTER_RE = /\p{L}/u;

function toAsciiDigits(text: string): string {
  return text.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
}

function normChar(ch: string, options?: NormalizeOptions): string {
  const alefYaa = options?.normalizeAlefYaa !== false;
  const mapped = (alefYaa ? ALEF_YAA_MAP[ch] : undefined) ?? ALWAYS_LETTER_MAP[ch];
  if (mapped) return mapped;
  if (ch === "\u0621" || isIgnorable(ch.charCodeAt(0)) || !LETTER_RE.test(ch)) return "";
  return ch.toLowerCase();
}

export function normalizeSearch(text: string, options?: NormalizeOptions): string {
  let out = "";
  let pendingSpace = false;
  for (const ch of text) {
    if (/\s/.test(ch)) {
      pendingSpace = out.length > 0;
      continue;
    }
    const n = normChar(ch, options);
    if (!n) continue;
    if (pendingSpace) {
      out += " ";
      pendingSpace = false;
    }
    out += n;
  }
  return out;
}

export function compactSearchText(original: string, options?: NormalizeOptions): string {
  let out = "";
  for (const ch of original) {
    const n = normChar(ch, options);
    if (n) out += n;
  }
  return out;
}

export function stripMarks(word: string): string {
  let out = "";
  for (const ch of word) if (!isIgnorable(ch.charCodeAt(0))) out += ch;
  return out;
}

function compactText(
  original: string,
  options?: NormalizeOptions
): { text: string; toOrig: number[] } {
  let text = "";
  const toOrig: number[] = [];
  for (let i = 0; i < original.length; i++) {
    const n = normChar(original[i], options);
    if (!n) continue;
    text += n;
    toOrig.push(i);
  }
  return { text, toOrig };
}

export interface AdvancedNormalizeOptions {
  unifyAlefMaksura?: boolean;
}

const ADV_ALEF_MAP: Record<string, string> = {
  "\u0623": "\u0627",
  "\u0625": "\u0627",
  "\u0622": "\u0627",
  "\u0671": "\u0627",
};
const ADV_PERSIAN_YEH = "\u06CC";
const ADV_ALEF_MAQSURA = "\u0649";
const ADV_YEH = "\u064A";

function advancedNormChar(ch: string, unifyAlefMaksura: boolean): string {
  const alef = ADV_ALEF_MAP[ch];
  if (alef) return alef;
  if (ch === "\u0670") return "\u0627";
  if (ch === ADV_PERSIAN_YEH || (unifyAlefMaksura && ch === ADV_ALEF_MAQSURA)) return ADV_YEH;
  if (isIgnorable(ch.charCodeAt(0)) || !LETTER_RE.test(ch)) return "";
  return ch.toLowerCase();
}

export function normalizeAdvancedSearch(
  text: string,
  options?: AdvancedNormalizeOptions
): string {
  const unify = options?.unifyAlefMaksura === true;
  let out = "";
  let pendingSpace = false;
  for (const ch of text) {
    if (/\s/.test(ch)) {
      pendingSpace = out.length > 0;
      continue;
    }
    const n = advancedNormChar(ch, unify);
    if (!n) continue;
    if (pendingSpace) {
      out += " ";
      pendingSpace = false;
    }
    out += n;
  }
  return out;
}

export function compactAdvancedText(
  original: string,
  options?: AdvancedNormalizeOptions
): string {
  const unify = options?.unifyAlefMaksura === true;
  let out = "";
  for (const ch of original) {
    const n = advancedNormChar(ch, unify);
    if (n) out += n;
  }
  return out;
}

function advancedCompactText(
  original: string,
  options?: AdvancedNormalizeOptions
): { text: string; toOrig: number[] } {
  const unify = options?.unifyAlefMaksura === true;
  let text = "";
  const toOrig: number[] = [];
  for (let i = 0; i < original.length; i++) {
    const n = advancedNormChar(original[i], unify);
    if (!n) continue;
    text += n;
    toOrig.push(i);
  }
  return { text, toOrig };
}

export interface HighlightSegment {
  text: string;
  highlight: boolean;
}

function findRanges(
  original: string,
  query: string,
  advanced: boolean,
  options?: NormalizeOptions & AdvancedNormalizeOptions
): { start: number; end: number }[] {
  const normalized = advanced
    ? normalizeAdvancedSearch(query, options)
    : normalizeSearch(query, options);
  const phrase = normalized.replace(/ /g, "");
  if (!phrase) return [];
  const mapped = advanced
    ? advancedCompactText(original, options)
    : compactText(original, options);
  const terms = mapped.text.includes(phrase)
    ? [phrase]
    : normalized.split(" ").filter((word) => word.length >= 2);
  const found: { start: number; end: number }[] = [];
  for (const term of terms) {
    let pos = mapped.text.indexOf(term);
    while (pos !== -1) {
      const next = pos + term.length;
      let end = next < mapped.toOrig.length ? mapped.toOrig[next] : original.length;
      while (end > mapped.toOrig[pos] && original[end - 1] === " ") end -= 1;
      found.push({ start: mapped.toOrig[pos], end });
      pos = mapped.text.indexOf(term, pos + term.length);
    }
  }
  found.sort((a, b) => a.start - b.start);
  const merged: { start: number; end: number }[] = [];
  for (const range of found) {
    const last = merged[merged.length - 1];
    if (last && range.start <= last.end) last.end = Math.max(last.end, range.end);
    else merged.push({ ...range });
  }
  return merged;
}

function toSegments(
  original: string,
  ranges: { start: number; end: number }[]
): HighlightSegment[] {
  if (ranges.length === 0) return [{ text: original, highlight: false }];
  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const range of ranges) {
    if (range.start > cursor) segments.push({ text: original.slice(cursor, range.start), highlight: false });
    segments.push({ text: original.slice(range.start, range.end), highlight: true });
    cursor = range.end;
  }
  if (cursor < original.length) segments.push({ text: original.slice(cursor), highlight: false });
  return segments;
}

export function getHighlightedSegments(
  originalText: string,
  query: string,
  options?: NormalizeOptions
): HighlightSegment[] {
  return toSegments(originalText, findRanges(originalText, query, false, options));
}

export function getAdvancedHighlight(
  originalText: string,
  terms: string[],
  options?: AdvancedNormalizeOptions
): { segments: HighlightSegment[] } {
  const ranges: { start: number; end: number }[] = [];
  for (const term of terms) {
    ranges.push(...findRanges(originalText, term, true, options));
  }
  ranges.sort((a, b) => a.start - b.start);
  const merged: { start: number; end: number }[] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range.start <= last.end) last.end = Math.max(last.end, range.end);
    else merged.push({ ...range });
  }
  return { segments: toSegments(originalText, merged) };
}

export { toAsciiDigits };

