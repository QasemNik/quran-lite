import type { SurahMeta } from "@core/types";
import { TAFSIR_SOURCES, type TafsirSourceId } from "@/lib/tafsir";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

interface QuickSearchCommandProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  surahs: SurahMeta[];
  onSelectSurah: (surahNumber: number) => void;
  onSelectTafsirSource: (sourceId: TafsirSourceId) => void;
}

/** Quick Command palette for jumping to a surah or a bundled tafsir source. */
export function QuickSearchCommand({
  open,
  onOpenChange,
  surahs,
  onSelectSurah,
  onSelectTafsirSource,
}: QuickSearchCommandProps) {
  const run = (action: () => void) => {
    onOpenChange(false);
    action();
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="البحث السريع"
      description="ابحث عن سورة أو مصدر تفسير للانتقال إليه">
      <CommandInput placeholder="ابحث عن سورة أو مصدر تفسير..." aria-label="البحث السريع" />
      <CommandList>
        <CommandEmpty>لا توجد نتائج مطابقة.</CommandEmpty>
        <CommandGroup heading="السور">
          {surahs.map((surah) => (
            <CommandItem
              key={surah.number}
              value={`${surah.number} ${surah.name}`}
              onSelect={() => run(() => onSelectSurah(surah.number))}
            >
              <span className="min-w-0 truncate">{surah.name}</span>
              <span className="mr-auto text-xs text-muted-foreground">{surah.number}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="مصادر التفسير">
          {TAFSIR_SOURCES.map((source) => (
            <CommandItem
              key={source.id}
              value={`${source.name} ${source.translator}`}
              onSelect={() => run(() => onSelectTafsirSource(source.id))}
            >
              <span>{source.name}</span>
              <span className="mr-auto text-xs text-muted-foreground">{source.source}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
