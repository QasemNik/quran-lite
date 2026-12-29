import { useEffect, useState } from "react";
import { SquareChevronsLeft } from "lucide-react";
import type { SurahMeta } from "@core/types";
import { fetchSurah } from "@/lib/data";
import { getJuzSurahs, JUZ_STARTS } from "@/lib/juz";
import { EntityCombobox } from "@/components/entity-combobox";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { JUZ_OPTIONS } from "@/lib/pickerOptions";

type SidebarMode = "surahs" | "juz";

export function QuranNavigationSidebar({ surahs, activeSurah, onNavigate }: {
  surahs: SurahMeta[];
  activeSurah: number;
  onNavigate: (surahNumber: number, ayahNumber?: number) => void;
}) {
  const [mode, setMode] = useState<SidebarMode>("surahs");
  const [selectedJuz, setSelectedJuz] = useState<number | null>(null);
  const [juzEndings, setJuzEndings] = useState<Map<number, { surah: number; ayah: number }>>(new Map());
  const [allSurahsOpen, setAllSurahsOpen] = useState(false);

  useEffect(() => {
    if (selectedJuz === null || juzEndings.size > 0) return;
    let alive = true;
    const startSurahs = [...new Set(JUZ_STARTS.slice(0, -1).map(start => start.surah))];
    void Promise.all(startSurahs.map(async (surahNumber) => {
      const edition = await fetchSurah(surahNumber);
      const ayahs = edition[0]?.ayahs ?? [];
      return ayahs.reduce<Map<number, { surah: number; ayah: number }>>((map, ayah) => {
        if (ayah.juz > 1 && ayah.juz < 30) map.set(ayah.juz, { surah: surahNumber, ayah: ayah.numberInSurah });
        return map;
      }, new Map());
    })).then(maps => {
      if (!alive) return;
      const merged = new Map<number, { surah: number; ayah: number }>();
      for (const map of maps) for (const [juz, end] of map) merged.set(juz, end);
      setJuzEndings(merged);
    }).catch((reason: unknown) => {
      // Fall back to the next juz start when canonical endings cannot be loaded.
      console.error("Failed to load juz endings:", reason);
    });
    return () => { alive = false; };
  }, [selectedJuz, juzEndings.size]);

  const juzEntries = selectedJuz ? getJuzSurahs(selectedJuz, surahs, juzEndings) : [];

  const selectSurah = (number: number) => { setAllSurahsOpen(false); onNavigate(number); };

  return (
    <>
      <aside aria-label="فهرس القرآن" className="side-modes reader-side surah-sidebar">
        <div id="surah-sidebar-body" className="side-panel-body">
          <Tabs value={mode} onValueChange={value => { setMode(value as SidebarMode); setSelectedJuz(null); }} className="side-tabs" dir="rtl">
            <TabsList className="mx-auto w-full" aria-label="طريقة الاختيار">
              <TabsTrigger value="surahs" className="side-mode"> السور</TabsTrigger>
              <TabsTrigger value="juz" className="side-mode"> الجزء</TabsTrigger>
            </TabsList>
            <TabsContent value="surahs" className="side-tab-content">
              <ScrollArea className="side-index-scroll">
                <div className="side-index" dir="rtl">
                  {surahs.map(surah => (
                    <Button type="button" variant="ghost" className="side-index-item" key={surah.number}
                      aria-current={surah.number === activeSurah ? "true" : undefined}
                      onClick={() => onNavigate(surah.number)}>
                      <span className="side-number" title={surah.name}>{surah.name}</span>
                      <span className="side-name">{surah.number}</span>
                    </Button>
                  ))}
                  {surahs.length === 0 ? <p className="hint">لم يتم العثور على سورة.</p> : null}
                </div>
                <ScrollBar orientation="vertical" />
              </ScrollArea>
            </TabsContent>

            <TabsContent value="juz" className="side-tab-content">
              <EntityCombobox options={JUZ_OPTIONS} value={selectedJuz ? String(selectedJuz) : ""}
                onValueChange={value => setSelectedJuz(Number(value))} label="اختر الجزء"
                placeholder="اختر الجزء (1–30)" className="w-full [&_input]:min-h-9" />
              <ScrollArea className="side-index-scroll">
                {selectedJuz === null ? (
                  <div className="side-index juz-list" dir="rtl">
                    {JUZ_STARTS.map(({ juz, surah, ayah }) => (
                      <Button type="button" variant="ghost" className="side-index-item"
                        key={juz} onClick={() => setSelectedJuz(juz)}>
                        <span className="side-number">الجزء {juz}</span>
                        <small className="side-meta">{surah}:{ayah}</small>
                      </Button>
                    ))}
                  </div>
                ) : (
                  <div className="juz-detail">
                    <Button type="button" variant="link" className="side-back" onClick={() => setSelectedJuz(null)}>← جميع الأجزاء</Button>
                    <p className="side-detail-title">الجزء {selectedJuz}</p>
                    <div className="side-index" dir="rtl">
                      {juzEntries.map(({ surah, from, to, startsHere }) => {
                        const surahMeta = surahs[surah - 1];
                        return (
                          <Button type="button" variant="ghost" className="side-index-item" key={surah}
                            aria-current={surah === activeSurah ? "true" : undefined}
                            onClick={() => onNavigate(surah, startsHere ? from : undefined)}>
                            <span className="side-number" title={surahMeta?.name || `السورة ${surah}`}>{surahMeta?.name || `السورة ${surah}`}</span>
                            <span className="side-name">{surah}</span>
                            <small className="side-meta">{from}–{to}</small>
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                )}
                <ScrollBar orientation="vertical" />
              </ScrollArea>
            </TabsContent>
          </Tabs>
          <div className="side-footer">
            <Button type="button" variant="link" className="side-link" onClick={() => setAllSurahsOpen(true)}>
              نمایش سوره‌ها
              <SquareChevronsLeft aria-hidden="true" />
            </Button>
          </div>
        </div> 
      </aside>

      <Dialog open={allSurahsOpen} onOpenChange={setAllSurahsOpen}>
        <DialogContent className="all-surahs-dialog" dir="rtl">
          <DialogHeader><DialogTitle>جميع السور (114)</DialogTitle></DialogHeader>
          <ScrollArea className="all-surahs-scroll">
            <div className="all-surahs-grid" dir="rtl">
              {surahs.map((surah) => (
                <Button key={surah.number} variant={surah.number === activeSurah ? "secondary" : "ghost"}
                  className="all-surahs-item" onClick={() => selectSurah(surah.number)}>
                  <span className="all-surahs-number">{surah.number}</span>
                  <span className="min-w-0 truncate">{surah.name}</span>
                </Button>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
}
