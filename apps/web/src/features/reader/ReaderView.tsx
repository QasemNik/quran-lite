import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { CircleChevronLeft, CircleChevronRight, Info } from "lucide-react";
import type { SurahEdition, SurahMeta } from "@core/types";
import { fetchScript, fetchSurah, type PageEntry } from "@/lib/data";
import { describeError } from "@/lib/errorMessages";
import { ErrorAlert } from "@/components/error-alert";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { ReaderToolbar } from "@/features/reader/ReaderToolbar";
import { ReaderMobileOptions } from "@/features/reader/ReaderMobileOptions";
import { DisplayModeMenuSection, StudyModeMenuSection, type DisplayMode } from "@/features/reader/ReaderMenuSections";
import { SurahHeading } from "@/features/reader/SurahHeading";
import type { WebScriptId } from "@/lib/scripts";
import { toArabicIndicDigits } from "@/lib/arabicDigits";

const QuranNavigationSidebar = lazy(() => import("@/features/reader/QuranNavigationSidebar").then(m => ({ default: m.QuranNavigationSidebar })));
const SurahInsightPanel = lazy(() => import("@/features/reader/SurahInsightPanel").then(m => ({ default: m.SurahInsightPanel })));

interface ReaderViewProps {
  surahs: SurahMeta[];
  activeSurah: number;
  fontSize: number;
  pageMap: PageEntry[];
  scriptId: WebScriptId;
  onScriptChange: (scriptId: WebScriptId) => void;
  onCopy: (text: string) => void;
  onNavigate: (surahNumber: number, ayahNumber?: number) => void;
  onSettings: () => void;
  onShowAllSurahs: () => void;
  onBookmarks: () => void;
  onToggleBookmark: () => void;
  isBookmarked: boolean;
  onPrint: () => void;
  onShare: (ayahNumber: number) => void;
  onDownload: () => void;
  targetAyah?: number;
  onSelectedAyahChange?: (ayahNumber: number) => void;
}

export function ReaderView({
  surahs, activeSurah, fontSize, pageMap, scriptId, onScriptChange,
  onCopy, onNavigate, onSettings, onShowAllSurahs, onBookmarks,
  onToggleBookmark, isBookmarked, onPrint, onShare, onDownload, targetAyah,
  onSelectedAyahChange,
}: ReaderViewProps) {
  const [edition, setEdition] = useState<SurahEdition | null>(null);
  const [scriptAyahs, setScriptAyahs] = useState<string[] | null>(null);
  const [scriptBismillah, setScriptBismillah] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedAyah, setSelectedAyah] = useState(1);
  const [displayMode, setDisplayMode] = useState<DisplayMode>("continuous");
  const [ayahInfoOpen, setAyahInfoOpen] = useState(false);
  const scrolledTargetRef = useRef<string | null>(null);

  const loadSurah = useCallback(() => {
    let alive = true;
    setEdition(null);
    setError(null);
    setSelectedAyah(1);
    fetchSurah(activeSurah)
      .then((data) => { if (alive) setEdition(data[0] ?? null); })
      .catch((reason: unknown) => {
        if (!alive) return;
        console.error("Failed to load surah data:", reason);
        setError(describeError("surah", surahs[activeSurah - 1]?.name).description);
      });
    return () => { alive = false; };
  }, [activeSurah, surahs]);

  useEffect(() => loadSurah(), [loadSurah, reloadKey]);

  useEffect(() => {
    // Clear previous script text so a newly selected script never shows stale glyphs.
    setScriptAyahs(null);
    setScriptBismillah(null);
    if (scriptId === "default") return;
    let alive = true;
    fetchScript(scriptId)
      .then((script) => {
        if (!alive) return;
        setScriptAyahs(script.surahs[activeSurah - 1] ?? null);
        setScriptBismillah(script.bismillah);
      })
      .catch((reason: unknown) => {
        if (!alive) return;
        console.error("Failed to load script:", reason);
        setError("تعذّر تحميل رسم الخط المختار. يتم عرض الرسم الافتراضي.");
      });
    return () => { alive = false; };
  }, [scriptId, activeSurah]);

  const meta = surahs[activeSurah - 1];
  const currentAyah = edition?.ayahs[selectedAyah - 1] ?? edition?.ayahs[0];
  const selectedJuz = currentAyah?.juz;
  const activePage = currentAyah?.page ?? 1;
  const visibleAyahs = displayMode === "page"
    ? edition?.ayahs.filter(ayah => ayah.page === activePage) ?? []
    : edition?.ayahs ?? [];

  useEffect(() => {
    if (edition?.number !== activeSurah || !targetAyah) {
      scrolledTargetRef.current = null;
      return;
    }
    setSelectedAyah(Math.min(targetAyah, edition.ayahs.length));
  }, [edition, activeSurah, targetAyah]);

  useEffect(() => {
    if (edition?.number !== activeSurah || !targetAyah) return;
    const clampedAyah = Math.min(targetAyah, edition.ayahs.length);
    const targetKey = `${activeSurah}:${clampedAyah}:${displayMode}`;
    if (scrolledTargetRef.current === targetKey) return;
    // Wait for page mode to render the target ayah before scrolling to it.
    const element = document.getElementById(`ayah-${clampedAyah}`);
    if (!element) return;
    scrolledTargetRef.current = targetKey;
    element.scrollIntoView({ block: "center" });
  }, [edition, activeSurah, targetAyah, displayMode, selectedAyah]);

  useEffect(() => {
    onSelectedAyahChange?.(selectedAyah);
  }, [selectedAyah, onSelectedAyahChange]);

  return (
    <section className="reader-page" aria-label="قراءة القرآن" dir="rtl">
        <ReaderToolbar surahs={surahs} activeSurah={activeSurah} activeJuz={selectedJuz ?? 1}
          activePage={activePage} selectedAyah={selectedAyah} pageMap={pageMap} scriptId={scriptId} onScriptChange={onScriptChange}
          onNavigate={onNavigate} isBookmarked={isBookmarked} onToggleBookmark={onToggleBookmark}
          onPrint={onPrint} onShare={onShare} onDownload={onDownload}
          mobileOptions={
            <ReaderMobileOptions
              displayMode={displayMode}
              activePage={activePage}
              onDisplayModeChange={setDisplayMode}
              isBookmarked={isBookmarked}
              onToggleBookmark={onToggleBookmark}
              onSettings={onSettings}
              onBookmarks={onBookmarks}
              onShowAllSurahs={onShowAllSurahs}
              onOpenAyahInfo={() => setAyahInfoOpen(true)}
            />
          } />

        <div className="reader-layout" data-reading-mode={displayMode}>
          <Suspense fallback={<div className="loading">…</div>}>
            <QuranNavigationSidebar surahs={surahs} activeSurah={activeSurah} onNavigate={onNavigate} />
          </Suspense>
          <div className="reader-surface">
            <SurahHeading surah={meta} activeSurah={activeSurah} />
            {error ? <ErrorAlert error={describeError("surah", meta?.name)} onRetry={() => setReloadKey(k => k + 1)} className="my-3" /> : null}
            {!edition && !error ? <div className="loading">جارٍ تحميل السورة…</div> : null}
            <div className="quran-passage" style={{ fontSize: `${fontSize}px` }} lang="ar">
              {edition?.bismillah && (displayMode === "continuous" || activePage === 1)
                ? <span className="bismillah">{scriptId === "default" ? edition.bismillah : scriptBismillah ?? edition.bismillah}</span>
                : null}
              {visibleAyahs.map((ayah) => {
                const index = ayah.numberInSurah - 1;
                const ayahText = scriptAyahs?.[index] ?? ayah.text;
                return (
                  <span className="ayah-inline" id={`ayah-${ayah.numberInSurah}`} key={ayah.number}>
                    <span>{ayahText}</span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" className="ayah-marker" type="button"
                          onClick={() => { setSelectedAyah(ayah.numberInSurah); onCopy(ayahText); }}
                          onFocus={() => setSelectedAyah(ayah.numberInSurah)}
                          aria-label={`نسخ الآية ${ayah.numberInSurah}`} title={`نسخ الآية ${ayah.numberInSurah}`}>
                          <span className="ayah-marker-number">{toArabicIndicDigits(ayah.numberInSurah)}</span>
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent dir="rtl">نسخ الآية {ayah.numberInSurah}</TooltipContent>
                    </Tooltip>
                  </span>
                );
              })}
            </div>
            <Pagination className="surah-navigation reader-surah-navigation" aria-label="التنقل بين السور" dir="rtl">
              <PaginationContent className="surah-pagination-content">
                <PaginationItem>
                  <Button variant="ghost" size="sm" className="surah-nav-btn"
                    onClick={() => onNavigate(activeSurah + 1)} disabled={activeSurah >= 114}
                    aria-label="السورة التالية">
                    <CircleChevronLeft aria-hidden="true" className="surah-nav-circle" />
                    <span aria-hidden="true" className="surah-nav-arrow">‹</span>
                    <span className="surah-nav-label">السورة التالية</span>
                  </Button>
                </PaginationItem>
                <PaginationItem>
                  <span className="surah-page-indicator" aria-live="polite">
                    {displayMode === "page" ? `صفحه ${activePage} · ` : ""}
                    آية {selectedAyah} من {meta?.numberOfAyahs ?? edition?.ayahs.length ?? 0}
                  </span>
                </PaginationItem>
                <PaginationItem>
                  <Button variant="ghost" size="sm" className="surah-nav-btn"
                    onClick={() => onNavigate(activeSurah - 1)} disabled={activeSurah <= 1}
                    aria-label="السورة السابقة">
                    <CircleChevronRight aria-hidden="true" className="surah-nav-circle" />
                    <span className="surah-nav-label">السورة السابقة</span>
                    <span aria-hidden="true" className="surah-nav-arrow">›</span>
                  </Button>
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
          <Suspense fallback={<div className="loading">…</div>}>
            <SurahInsightPanel surahNumber={activeSurah} surahName={meta?.name || `السورة ${activeSurah}`}
              ayahNumber={selectedAyah} juz={selectedJuz} />
          </Suspense>
        </div>

        <footer className="reader-footer-bar">
          <div className="footer-start">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="footer-mode-btn">نوع نمایش صفحه</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DisplayModeMenuSection displayMode={displayMode} activePage={activePage} onSelect={setDisplayMode} />
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="footer-mode-btn">حالت مطالعه</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <StudyModeMenuSection
                  isBookmarked={isBookmarked}
                  onToggleBookmark={onToggleBookmark}
                  onSettings={onSettings}
                  onBookmarks={onBookmarks}
                  onShowAllSurahs={onShowAllSurahs}
                />
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="sm" className="footer-mode-btn footer-info-btn" onClick={() => setAyahInfoOpen(true)}>
                <Info aria-hidden="true" />
                <span>نمایش اطلاعات آیات</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent dir="rtl">اطلاعات الآية المختارة</TooltipContent>
          </Tooltip>
        </footer>

        <Dialog open={ayahInfoOpen} onOpenChange={setAyahInfoOpen}>
          <DialogContent className="app-dialog" dir="rtl">
            <DialogHeader><DialogTitle>معلومات الآية</DialogTitle></DialogHeader>
            <dl className="ayah-info-details">
              <div><dt>السورة</dt><dd>{meta?.name || `السورة ${activeSurah}`} ({activeSurah})</dd></div>
              <div><dt>الآية</dt><dd>{selectedAyah} من {meta?.numberOfAyahs ?? edition?.ayahs.length ?? 0}</dd></div>
              {selectedJuz ? <div><dt>الجزء</dt><dd>{selectedJuz}</dd></div> : null}
              {currentAyah?.page ? <div><dt>الصفحة</dt><dd>{currentAyah.page}</dd></div> : null}
              {currentAyah?.hizbQuarter ? <div><dt>ربع الحزب</dt><dd>{currentAyah.hizbQuarter}</dd></div> : null}
            </dl>
            <Separator className="my-3" />
            <Button variant="outline" onClick={() => setAyahInfoOpen(false)}>إغلاق</Button>
          </DialogContent>
        </Dialog>
    </section>
  );
}
