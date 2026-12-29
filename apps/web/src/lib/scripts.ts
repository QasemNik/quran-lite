import type { ComboboxOption } from "@/components/entity-combobox";

export type WebScriptId = "default" | "uthmani" | "uthmani-min" | "simple-min" | "simple-plain";

/** All options come from canonical shared dataset scripts; "default" uses surah_*.json verbatim. */
export const SCRIPT_OPTIONS: readonly ComboboxOption[] = [
  { value: "default", label: "الرسم العثماني" },
  { value: "uthmani", label: "الرسم العثماني (مفصّل)" },
  { value: "uthmani-min", label: "الرسم العثماني (مبسّط)" },
  { value: "simple-min", label: "الرسم الهجائي المبسّط" },
  { value: "simple-plain", label: "الرسم الهجائي العادي" },
];

/** Validates a combobox value before narrowing it to a supported script id. */
export function isWebScriptId(value: string): value is WebScriptId {
  return SCRIPT_OPTIONS.some((option) => option.value === value);
}
