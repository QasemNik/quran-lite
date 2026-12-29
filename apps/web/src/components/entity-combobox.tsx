import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox";
import { cn } from "@/lib/utils";

export interface ComboboxOption {
  value: string;
  label: string;
  hint?: string;
  disabled?: boolean;
}

interface EntityComboboxProps {
  options: readonly ComboboxOption[];
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  placeholder?: string;
  emptyText?: string;
  className?: string;
  disabled?: boolean;
  readOnly?: boolean;
}

/** Normalizes Arabic labels for tolerant search without altering displayed Quranic text. */
function normalizeArabic(value: string): string {
  return value
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase()
    .trim();
}

/** Reusable shadcn Combobox for surah, juz, hizb, language, and source pickers. */
export function EntityCombobox({
  options,
  value,
  onValueChange,
  label,
  placeholder = "اختر...",
  emptyText = "لا توجد نتائج مطابقة.",
  className,
  disabled = false,
  readOnly = false,
}: EntityComboboxProps) {
  const selected = options.find((option) => option.value === value) ?? null;

  return (
    <Combobox<ComboboxOption>
      value={selected}
      items={options}
      disabled={disabled}
      itemToStringLabel={(item) => item?.label ?? ""}
      isItemEqualToValue={(item, selectedValue) => item.value === selectedValue?.value}
      filter={(item, query) => {
        const normalized = normalizeArabic(query);
        if (!normalized) return true;
        return normalizeArabic(`${item.label} ${item.value} ${item.hint ?? ""}`).includes(normalized);
      }}
      onValueChange={(next) => {
        if (next && next.value !== value) onValueChange(next.value);
      }}
    >
      {readOnly ? (
        <ComboboxTrigger
          aria-label={label}
          className={cn(
            "entity-combobox entity-combobox-trigger inline-flex min-h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-2 text-sm text-foreground",
            className,
          )}
        >
          <span>{selected?.label ?? placeholder}</span>
        </ComboboxTrigger>
      ) : (
        <ComboboxInput
          showTrigger={!disabled}
          aria-label={label}
          placeholder={placeholder}
          className={cn(
            "entity-combobox w-[min(280px,62vw)] [&_input]:min-h-9 [&_input]:text-sm [&_input]:text-foreground [&_input]:placeholder:text-muted-foreground",
            className,
          )}
        />
      )}
      <ComboboxContent align="start" dir="rtl" className="entity-combobox-content">
        <ComboboxList>
          {(option: ComboboxOption) => (
            <ComboboxItem key={option.value} value={option} disabled={option.disabled}
              className="justify-between gap-3">
              <span className="min-w-0 truncate">{option.label}</span>
              {option.hint ? (
                <span className="shrink-0 text-xs text-muted-foreground">{option.hint}</span>
              ) : null}
            </ComboboxItem>
          )}
        </ComboboxList>
        <ComboboxEmpty className="p-3 text-sm text-muted-foreground">{emptyText}</ComboboxEmpty>
      </ComboboxContent>
    </Combobox>
  );
}
