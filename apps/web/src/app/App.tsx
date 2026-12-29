"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { SurahMeta } from "@core/types";
import { ReaderView } from "@/features/reader/ReaderView";
import { SettingsPanel } from "@/features/settings/SettingsPanel";
import { fetchPageMap, fetchSurah, fetchSurahList, type PageEntry } from "@/lib/data";
import { FALLBACK_SURAHS } from "@/lib/constants";
import { describeError, type MeaningfulError } from "@/lib/errorMessages";
import type { WebScriptId } from "@/lib/scripts";
import { TAFSIR_SOURCES, type TafsirSourceId } from "@/lib/tafsir";
import { SiteHeader } from "@/components/SiteHeader";
import { BackToTop } from "@/components/BackToTop";
import { ErrorAlert } from "@/components/error-alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { View } from "@/navigation/config";

const AdvancedPanel = lazy(() => import("@/features/search/AdvancedPanel").then(m => ({ default: m.AdvancedPanel })));
const SearchPanel = lazy(() => import("@/features/search/SearchPanel").then(m => ({ default: m.SearchPanel })));
const SurahMenu = lazy(() => import("@/features/surah-menu/SurahMenu").then(m => ({ default: m.SurahMenu })));
const TafsirView = lazy(() => import("@/features/tafsir-page/TafsirView").then(m => ({ default: m.TafsirView })));

function defaultFontSize() {
  if (typeof window === "undefined") return 30;
  return window.innerWidth >= 1600 ? 36 : window.innerWidth >= 1024 ? 34 : window.innerWidth >= 768 ? 30 : 26;
}

export function App() {
  const [surahs, setSurahs] = useState<SurahMeta[]>(FALLBACK_SURAHS);
  const surahsRef = useRef<SurahMeta[]>(FALLBACK_SURAHS);
  const [pageMap, setPageMap] = useState<PageEntry[]>([]);
  const [activeSurah, setActiveSurah] = useState(1);
  const [targetAyah, setTargetAyah] = useState<number | undefined>();
  const [view, setView] = useState<View>("reader");
  const [fontSize, setFontSize] = useState<number>(30);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [scriptId, setScriptId] = useState<WebScriptId>("default");
  const [tafsirSource, setTafsirSource] = useState<TafsirSourceId>(TAFSIR_SOURCES[0].id);
  const [showSettings, setShowSettings] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [actionError, setActionError] = useState<MeaningfulError | null>(null);
  const [copyError, setCopyError] = useState<MeaningfulError | null>(null);
  const [dataError, setDataError] = useState<MeaningfulError | null>(null);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [activeAyah, setActiveAyah] = useState(1);

  useEffect(() => {
    setFontSize(defaultFontSize());

    try {
      const saved: unknown = JSON.parse(window.localStorage.getItem("quran-lite-bookmarks") ?? "[]");
      if (Array.isArray(saved)) {
        setBookmarks(saved.filter((value: unknown): value is number =>
          typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 114
        ));
      }
    } catch {
      // Browser storage can be disabled or contain malformed data.
    }
  }, []);

  const toggleBookmark = () => {
    const updated = bookmarks.includes(activeSurah) ? bookmarks.filter(n => n !== activeSurah) : [activeSurah, ...bookmarks];
    setBookmarks(updated);
    try { window.localStorage.setItem("quran-lite-bookmarks", JSON.stringify(updated)); } catch { /* Storage may be unavailable. */ }
  };

  useEffect(() => {
    let alive = true;
    fetchSurahList().then((items) => {
      if (!alive) return;
      surahsRef.current = items;
      setSurahs(items);
      // Revalidate a restored ayah against the canonical surah catalogue.
      const url = new URL(window.location.href);
      const rawSurah = Number(url.searchParams.get("surah"));
      const rawAyah = Number(url.searchParams.get("ayah"));
      const meta = items[rawSurah - 1];
      if (Number.isInteger(rawAyah) && rawAyah > 0 && meta && rawAyah > meta.numberOfAyahs) {
        setTargetAyah(undefined);
        url.searchParams.delete("ayah");
        window.history.replaceState(null, "", url);
      }
    }).catch((reason: unknown) => {
      console.error("Failed to load surah list:", reason);
      if (alive) setDataError(describeError("surah-list"));
    });
    fetchPageMap().then((items) => {
      if (alive) setPageMap(items);
    }).catch((reason: unknown) => {
      console.error("Failed to load page map:", reason);
    });

    const restoreFromUrl = () => {
      const url = new URL(window.location.href);
      const rawSurah = Number(url.searchParams.get("surah"));
      const nextSurah = Number.isInteger(rawSurah) && rawSurah >= 1 && rawSurah <= 114 ? rawSurah : 1;
      const rawAyah = Number(url.searchParams.get("ayah"));
      const surahMeta = surahsRef.current[nextSurah - 1];
      const validAyah = Number.isInteger(rawAyah) && rawAyah >= 1 &&
        rawAyah <= (surahMeta?.numberOfAyahs || 286)
        ? rawAyah
        : undefined;
      const rawView = url.searchParams.get("view");
      const allowedViews: View[] = ["reader", "surahs", "search", "tafsir"];

      setActiveSurah(nextSurah);
      setTargetAyah(validAyah);
      setView(rawView && allowedViews.includes(rawView as View) ? rawView as View : "reader");
      const source = url.searchParams.get("source");
      const validSource = TAFSIR_SOURCES.find((item) => item.id === source);
      setTafsirSource(validSource?.id ?? TAFSIR_SOURCES[0].id);
    };

    restoreFromUrl();
    window.addEventListener("popstate", restoreFromUrl);
    return () => {
      alive = false;
      window.removeEventListener("popstate", restoreFromUrl);
    };
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const copyAyahText = async (text: string) => {
    setCopyError(null);
    try { await navigator.clipboard.writeText(text); setStatusMessage("تم نسخ الآية"); }
    catch (reason) {
      console.error("Clipboard error:", reason);
      setStatusMessage("");
      setCopyError(describeError("clipboard"));
    }
  };

  const handleShare = async (ayahNumber?: number) => {
    setActionError(null);
    const name = surahs[activeSurah - 1]?.name || `السورة ${activeSurah}`;
    const maxAyahs = surahs[activeSurah - 1]?.numberOfAyahs ?? 0;
    const requestedAyah = ayahNumber ?? targetAyah;
    const selectedAyah = Number.isInteger(requestedAyah) && requestedAyah && requestedAyah >= 1 &&
      (!maxAyahs || requestedAyah <= maxAyahs) ? requestedAyah : undefined;
    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set("surah", String(activeSurah));
    shareUrl.searchParams.set("view", "reader");
    if (selectedAyah) shareUrl.searchParams.set("ayah", String(selectedAyah));
    else shareUrl.searchParams.delete("ayah");
    const url = shareUrl.toString();
    try {
      if (navigator.share) {
        await navigator.share({
          title: `سورة ${name} | Quran Reader Lite`,
          text: selectedAyah ? `الآية ${selectedAyah} من سورة ${name}` : `سورة ${name}`,
          url,
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      setStatusMessage("تم نسخ رابط السورة للمشاركة");
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === "AbortError") return;
      console.error("Share error:", reason);
      setActionError({
        title: "تعذّرت مشاركة السورة",
        description: "لم يتوفر خيار المشاركة في هذا المتصفح. يمكنك نسخ الرابط من شريط العنوان.",
      });
    }
  };

  const handleDownload = async () => {
    setActionError(null);
    try {
      const editions = await fetchSurah(activeSurah);
      const name = surahs[activeSurah - 1]?.name || `السورة ${activeSurah}`;
      const lines = [`سورة ${name}`, ...(editions[0]?.ayahs.map(a => `${a.numberInSurah}. ${a.text}`) ?? [])];
      const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
      const link = document.createElement("a");
      const objectUrl = URL.createObjectURL(blob);
      link.href = objectUrl;
      link.download = `surah-${activeSurah}.txt`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1_000);
      setStatusMessage("تم تنزيل نص السورة");
    } catch (reason) {
      console.error("Download error:", reason);
      setActionError(describeError("surah", surahs[activeSurah - 1]?.name));
    }
  };

  const writeUrlState = (updates: Record<string, string | null>) => {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(updates)) {
      if (value === null) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    window.history.pushState(null, "", url);
  };

  const navigate = (surahNumber: number, ayahNumber?: number) => {
    if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) return;
    const ayahCount = surahs[surahNumber - 1]?.numberOfAyahs ?? 0;
    const validAyah = Number.isInteger(ayahNumber) && ayahNumber && ayahNumber > 0 &&
      (!ayahCount || ayahNumber <= ayahCount) ? ayahNumber : undefined;
    setActiveSurah(surahNumber);
    setTargetAyah(validAyah);
    setView("reader");
    setBookmarksOpen(false);
    writeUrlState({ surah: String(surahNumber), ayah: validAyah ? String(validAyah) : null, view: "reader", source: null });
    window.scrollTo({ top: 0 });
  };

  const selectView = (nextView: View) => {
    setView(nextView);
    setTargetAyah(undefined);
    writeUrlState({ view: nextView, ayah: null, source: nextView === "tafsir" ? tafsirSource : null });
    window.scrollTo({ top: 0 });
  };

  const openTafsirSource = (sourceId: TafsirSourceId) => {
    setTafsirSource(sourceId);
    setTargetAyah(undefined);
    setView("tafsir");
    writeUrlState({ view: "tafsir", source: sourceId, ayah: null });
    window.scrollTo({ top: 0 });
  };

  const handlePrint = () => window.print();

  return (
    <TooltipProvider delayDuration={250}>
      <div className="app-shell">
        <SiteHeader view={view} onView={selectView}
          settingsOpen={showSettings} onSettings={() => setShowSettings(value => !value)}
          onBookmarks={() => setBookmarksOpen(true)} surahs={surahs}
          fontSize={fontSize} onFontSizeChange={setFontSize} theme={theme} onThemeChange={setTheme}
          onSelectSurah={navigate} onSelectTafsirSource={openTafsirSource}
          readerActions={view === "reader" ? {
            isBookmarked: bookmarks.includes(activeSurah),
            onToggleBookmark: toggleBookmark,
            onPrint: handlePrint,
            onShare: () => { void handleShare(activeAyah); },
            onDownload: () => { void handleDownload(); },
          } : undefined} />

        <main id="main-content" className="site-container">
          {dataError ? <ErrorAlert error={dataError} className="my-3" /> : null}
          {actionError ? <ErrorAlert error={actionError} className="my-3" /> : null}
          {copyError ? <ErrorAlert error={copyError} className="my-3" /> : null}
          {statusMessage ? <p className="hint" role="status">{statusMessage}</p> : null}

          <Dialog open={bookmarksOpen} onOpenChange={setBookmarksOpen}>
            <DialogContent dir="rtl" className="app-dialog">
              <DialogHeader><DialogTitle>المحفوظات</DialogTitle></DialogHeader>
              <Button variant="outline" onClick={toggleBookmark}>
                {bookmarks.includes(activeSurah) ? "إزالة حفظ السورة" : "حفظ السورة"}
              </Button>
              {bookmarks.length ? <ul className="bookmark-list">{bookmarks.map(n => <li key={n}>
                <Button variant="ghost" onClick={() => navigate(n)}>{surahs[n - 1]?.name || n}</Button>
              </li>)}</ul> : <p className="hint">لا توجد سور محفوظة بعد.</p>}
            </DialogContent>
          </Dialog>

          <Dialog open={showSettings} onOpenChange={setShowSettings}>
            <DialogContent dir="rtl" className="app-dialog">
              <DialogHeader><DialogTitle>الإعدادات</DialogTitle></DialogHeader>
              <SettingsPanel fontSize={fontSize} theme={theme}
                onFontSizeChange={setFontSize} onThemeChange={setTheme}
                onClose={() => setShowSettings(false)} />
            </DialogContent>
          </Dialog>

          {view === "reader" ? (
            <ReaderView surahs={surahs} activeSurah={activeSurah} fontSize={fontSize}
              pageMap={pageMap} scriptId={scriptId} onScriptChange={setScriptId}
              onCopy={(text) => void copyAyahText(text)} onNavigate={navigate}
              onSettings={() => setShowSettings(true)}
              onShowAllSurahs={() => selectView("surahs")}
              onBookmarks={() => setBookmarksOpen(true)}
              onToggleBookmark={toggleBookmark} isBookmarked={bookmarks.includes(activeSurah)}
              onPrint={handlePrint} onShare={(ayahNumber) => void handleShare(ayahNumber)}
              onDownload={() => void handleDownload()} targetAyah={targetAyah}
              onSelectedAyahChange={setActiveAyah} />
          ) : null}

          <Suspense fallback={<div className="loading">جارٍ تحميل الصفحة…</div>}>
            {view === "surahs" ? <SurahMenu surahs={surahs} activeSurah={activeSurah} onSelect={navigate} /> : null}
            {view === "search" ? (
              <>
                <SearchPanel surahs={surahs} activeSurah={activeSurah} onNavigate={navigate} />
                <AdvancedPanel surahs={surahs} currentSurah={activeSurah} onNavigate={navigate} />
              </>
            ) : null}
            {view === "tafsir" ? (
              <TafsirView surahs={surahs} activeSurah={activeSurah} sourceId={tafsirSource}
                onSourceChange={setTafsirSource} onNavigate={navigate} />
            ) : null}
          </Suspense>
        </main>
        <BackToTop />
      </div>
    </TooltipProvider>
  );
}

export default App;
