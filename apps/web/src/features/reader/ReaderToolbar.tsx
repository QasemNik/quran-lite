import { useState, type ReactNode } from "react";
import { EllipsisVertical, X } from "lucide-react";
import type { SurahMeta } from "@core/types";
import { EntityCombobox } from "@/components/entity-combobox";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { JUZ_STARTS } from "@/lib/juz";
import { JUZ_OPTIONS, surahOptions } from "@/lib/pickerOptions";
import { isWebScriptId, SCRIPT_OPTIONS, type WebScriptId } from "@/lib/scripts";
import type { PageEntry } from "@/lib/data";
import { ReaderActionButtons } from "@/features/reader/ReaderActionButtons";

interface ReaderToolbarProps {
  surahs: SurahMeta[];
  activeSurah: number;
  activeJuz: number;
  activePage: number;
  selectedAyah: number;
  pageMap: PageEntry[];
  scriptId: WebScriptId;
  onScriptChange: (scriptId: WebScriptId) => void;
  onNavigate: (surahNumber: number, ayahNumber?: number) => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onPrint: () => void;
  onShare: (ayahNumber: number) => void;
  onDownload: () => void;
  /** Extra mobile-only controls rendered beside the tools trigger. */
  mobileOptions?: ReactNode;
}

/** Surah/juz/page/script pickers and surah actions aligned in one row. */
export function ReaderToolbar({
  surahs, activeSurah, activeJuz, activePage, selectedAyah, pageMap, scriptId, onScriptChange, onNavigate,
  isBookmarked, onToggleBookmark, onPrint, onShare, onDownload, mobileOptions,
}: ReaderToolbarProps) {
  const [toolsOpen, setToolsOpen] = useState(false);
  const pageOptions = pageMap.map(({ page }) => ({ value: String(page), label: String(page) }));
  const activeScript = SCRIPT_OPTIONS.find(option => option.value === scriptId);
  const changeScript = (value: string) => {
    if (isWebScriptId(value)) onScriptChange(value);
  };

  return (
    <>
      <div className="reader-toolbar reader-toolbar-desktop" aria-label="أدوات القراءة" dir="rtl">
        <div className="reader-chip">
          <span className="chip-label">سوره :</span>
          <EntityCombobox options={surahOptions(surahs)} value={String(activeSurah)}
            onValueChange={value => onNavigate(Number(value))} label="السورة"
            placeholder={surahs[activeSurah - 1]?.name || `السورة ${activeSurah}`}
            className="reader-chip-combobox" />
        </div>

        <div className="reader-chip">
          <span className="chip-label">جزء :</span>
          <EntityCombobox options={JUZ_OPTIONS} value={String(activeJuz)}
            onValueChange={value => {
              const start = JUZ_STARTS.find(item => item.juz === Number(value));
              if (start) onNavigate(start.surah, start.ayah);
            }}
            label="الجزء" placeholder={String(activeJuz)} className="reader-chip-combobox" />
        </div>

        <div className="reader-chip">
          <span className="chip-label">صفحه :</span>
          <EntityCombobox options={pageOptions} value={String(activePage)}
            onValueChange={value => {
              const entry = pageMap.find(item => item.page === Number(value));
              if (entry) onNavigate(entry.surah, entry.ayah);
            }}
            label="الصفحة" placeholder={String(activePage)} className="reader-chip-combobox" />
        </div>

        <div className="reader-chip reader-chip-script">
          <span className="chip-label">رسم الخط :</span>
          <EntityCombobox options={SCRIPT_OPTIONS} value={scriptId}
            onValueChange={changeScript}
            label="رسم الخط" placeholder={activeScript?.label || "الرسم العثماني"}
            className="reader-chip-combobox" />
        </div>

        <ReaderActionButtons
          variant="toolbar"
          isBookmarked={isBookmarked}
          onToggleBookmark={onToggleBookmark}
          onPrint={onPrint}
          onShare={() => onShare(selectedAyah)}
          onDownload={onDownload}
        />
      </div>

      <div className="reader-mobile-tools" dir="rtl">
        {mobileOptions}
        <Sheet open={toolsOpen} onOpenChange={setToolsOpen}>
          <SheetTrigger asChild>
            <Button type="button" variant="ghost" size="icon" className="reader-tools-trigger"
              aria-label="أدوات القراءة" aria-expanded={toolsOpen}>
              <EllipsisVertical aria-hidden="true" size={22} />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" showCloseButton={false}
            className="drawer-sheet reader-tools-sheet p-0" dir="rtl">
            <SheetHeader className="drawer-sheet-header">
              <SheetTitle>أدوات القراءة</SheetTitle>
              <SheetClose asChild>
                <Button variant="ghost" size="icon" className="drawer-close-btn" aria-label="إغلاق أدوات القراءة">
                  <X aria-hidden="true" size={22} />
                </Button>
              </SheetClose>
            </SheetHeader>
            <Separator />
            <div className="reader-tools-body">
              <div className="reader-tool-field">
                <span className="reader-tool-label">السورة</span>
                <EntityCombobox options={surahOptions(surahs)} value={String(activeSurah)}
                  onValueChange={value => { setToolsOpen(false); onNavigate(Number(value)); }}
                  label="السورة" placeholder={surahs[activeSurah - 1]?.name || `السورة ${activeSurah}`}
                  className="reader-tool-combobox" />
              </div>
              <div className="reader-tool-field">
                <span className="reader-tool-label">الجزء</span>
                <EntityCombobox options={JUZ_OPTIONS} value={String(activeJuz)}
                  onValueChange={value => {
                    const start = JUZ_STARTS.find(item => item.juz === Number(value));
                    setToolsOpen(false);
                    if (start) onNavigate(start.surah, start.ayah);
                  }}
                  label="الجزء" placeholder={String(activeJuz)} className="reader-tool-combobox" />
              </div>
              <div className="reader-tool-field">
                <span className="reader-tool-label">الصفحة</span>
                <EntityCombobox options={pageOptions} value={String(activePage)}
                  onValueChange={value => {
                    const entry = pageMap.find(item => item.page === Number(value));
                    setToolsOpen(false);
                    if (entry) onNavigate(entry.surah, entry.ayah);
                  }}
                  label="الصفحة" placeholder={String(activePage)} className="reader-tool-combobox" />
              </div>
              <div className="reader-tool-field">
                <span className="reader-tool-label">رسم الخط</span>
                <EntityCombobox options={SCRIPT_OPTIONS} value={scriptId}
                  onValueChange={value => { setToolsOpen(false); changeScript(value); }}
                  label="رسم الخط" placeholder={activeScript?.label || "الرسم العثماني"}
                  className="reader-tool-combobox" />
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
