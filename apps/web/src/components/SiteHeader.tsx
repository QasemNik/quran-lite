import { lazy, Suspense, useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { getNavigationLabel, homeNavigationItem, navigation, type NavigationLanguage, type View } from "@/navigation/config";
import { EntityCombobox } from "@/components/entity-combobox";
import { MegaMenu } from "@/components/MegaMenu";
import { NavigationAccordion } from "@/components/NavigationAccordion";
import { NavigationIcon } from "@/components/NavigationIcon";
import { Button } from "@/components/ui/button";
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from "@/components/ui/navigation-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { SurahMeta } from "@core/types";
import type { TafsirSourceId } from "@/lib/tafsir";
import { ReaderActionButtons, type ReaderActionHandlers } from "@/features/reader/ReaderActionButtons";

const QuickSearchCommand = lazy(() => import("@/components/QuickSearchCommand").then(m => ({ default: m.QuickSearchCommand })));

const language: NavigationLanguage = "ar";

const LANGUAGE_OPTIONS = [
  { value: "ar", label: "العربية" },
  { value: "fa", label: "فارسی (قريباً)", disabled: true },
  { value: "en", label: "English (soon)", disabled: true },
] as const;

export function SiteHeader({ view, onView, onSettings, settingsOpen, onBookmarks, surahs,
  fontSize, onFontSizeChange, theme, onThemeChange,
  onSelectSurah, onSelectTafsirSource, readerActions }: {
  view: View;
  onView: (view: View) => void;
  onSettings: () => void;
  settingsOpen: boolean;
  onBookmarks: () => void;
  surahs: SurahMeta[];
  fontSize: number;
  onFontSizeChange: (size: number) => void;
  theme: "light" | "dark";
  onThemeChange: (theme: "light" | "dark") => void;
  onSelectSurah: (surahNumber: number) => void;
  onSelectTafsirSource: (sourceId: TafsirSourceId) => void;
  readerActions?: ReaderActionHandlers;
}) {
  const [drawer, setDrawer] = useState(false);
  const [openMenu, setOpenMenu] = useState("");
  const [quickSearch, setQuickSearch] = useState(false);
  const [interfaceLanguage, setInterfaceLanguage] = useState("ar");
  const [displayPopover, setDisplayPopover] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setQuickSearch(open => !open);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const select = (destination: View) => { onView(destination); setOpenMenu(""); setDrawer(false); };
  const runDrawerAction = (action: () => void) => { setDrawer(false); action(); };
  const groupActive = (id: string) => (view === "tafsir" && id === "tafsir") || (view === "search" && id === "quran") || (view === "surahs" && id === "quran") || (view === "reader" && id === "quran");

  const displaySettings = (
    <div className="header-display-popover" dir="rtl">
      <p className="font-semibold">إعدادات العرض</p>
      <Separator className="my-2" />
      <label className="flex flex-col gap-2 text-sm">
        <span>حجم خط المصحف: {fontSize}px</span>
        <Slider value={[fontSize]} min={18} max={44} step={2}
          onValueChange={([value]) => onFontSizeChange(value)} aria-label="حجم خط المصحف" />
      </label>
      <div className="mt-3 flex items-center justify-between gap-2 text-sm">
        <span>المظهر</span>
        <div className="flex gap-1">
          <Button variant={theme === "light" ? "secondary" : "ghost"} size="sm" onClick={() => onThemeChange("light")}>فاتح</Button>
          <Button variant={theme === "dark" ? "secondary" : "ghost"} size="sm" onClick={() => onThemeChange("dark")}>داكن</Button>
        </div>
      </div>
      <Separator className="my-2" />
      <Button variant="outline" size="sm" onClick={() => { setDisplayPopover(false); onSettings(); }}>جميع الإعدادات</Button>
    </div>
  );

  return <>
    <header className="site-header" dir="rtl">
      <div className="header-main site-container">
        <Sheet open={drawer} onOpenChange={setDrawer}>
          <Tooltip>
            <TooltipTrigger asChild>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="hamburger" aria-label="فتح القائمة" aria-expanded={drawer}>
                  <Menu aria-hidden="true" size={24} strokeWidth={2} />
                </Button>
              </SheetTrigger>
            </TooltipTrigger>
            <TooltipContent dir="rtl">فتح القائمة</TooltipContent>
          </Tooltip>
          <SheetContent side="right" className="drawer-sheet flex flex-col gap-0 p-0" dir="rtl">
            <SheetHeader className="drawer-sheet-header">
              <SheetTitle>فهرس الموقع</SheetTitle>
              <SheetClose asChild>
                <Button variant="ghost" size="icon" className="drawer-close-btn" aria-label="إغلاق القائمة"><X aria-hidden="true" size={22} /></Button>
              </SheetClose>
            </SheetHeader>
            <Separator />
            <ScrollArea className="drawer-sheet-scroll flex-1">
              <div className="drawer-actions">
                <Button variant="ghost" className="drawer-link" onClick={() => runDrawerAction(() => setQuickSearch(true))}>البحث السريع</Button>
                <Button variant="ghost" className="drawer-link" onClick={() => select("search")}>البحث في القرآن</Button>
                <Button variant="ghost" className="drawer-link" onClick={() => select("reader")}>الرئيسية</Button>
                <Button variant="ghost" className="drawer-link" onClick={() => runDrawerAction(onBookmarks)}>المحفوظات</Button>
                <Button variant="ghost" className="drawer-link" onClick={() => runDrawerAction(onSettings)} aria-expanded={settingsOpen}>الإعدادات</Button>
                <div className="drawer-link drawer-language">
                  <span>لغة الواجهة</span>
                  <EntityCombobox options={LANGUAGE_OPTIONS} value={interfaceLanguage} onValueChange={setInterfaceLanguage}
                    label="لغة الواجهة" placeholder="العربية" readOnly className="w-full min-h-9 justify-between" />
                </div>
                {view === "reader" && readerActions ? (
                  <div className="drawer-reader-section" dir="rtl">
                    <p className="drawer-section-title">أدوات السورة</p>
                    <ReaderActionButtons
                      variant="drawer"
                      isBookmarked={readerActions.isBookmarked}
                      onToggleBookmark={() => runDrawerAction(readerActions.onToggleBookmark)}
                      onPrint={() => runDrawerAction(readerActions.onPrint)}
                      onShare={() => runDrawerAction(readerActions.onShare)}
                      onDownload={() => runDrawerAction(readerActions.onDownload)}
                    />
                  </div>
                ) : null}
              </div>
              <Separator className="my-2" />
              <NavigationAccordion language={language} onSelect={select} />
            </ScrollArea>
          </SheetContent>
        </Sheet>

        <Button variant="ghost" className="brand-lockup" onClick={() => select("reader")}>
          <span className="brand-mark" aria-hidden="true">
            <img src={"/assets/quran-logo.svg"} alt="" className="brand-logo" />
          </span>
          <span className="brand-copy">
            <span className="brand">Quran Reader Lite</span>
            <span className="brand-tagline">قرآن، نور و هداية</span>
          </span>
        </Button>
        <div className="header-actions">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" className="header-quick-search" onClick={() => setQuickSearch(true)} aria-label="جستجو در قرآن">
                <NavigationIcon name="search" />
                <span className="header-quick-search-label">جستجو در قرآن ...</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent dir="rtl">البحث السريع (Ctrl+K)</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="header-icon-btn" onClick={onBookmarks} aria-label="المحفوظات">
                <NavigationIcon name="bookmark" />
              </Button>
            </TooltipTrigger>
            <TooltipContent dir="rtl">المحفوظات</TooltipContent>
          </Tooltip>

          <div className="header-language">
            <NavigationIcon name="globe" className="nav-icon" />
            <EntityCombobox options={LANGUAGE_OPTIONS} value={interfaceLanguage} onValueChange={setInterfaceLanguage}
              label="لغة الواجهة" placeholder="العربية" readOnly className="language-combobox" />
          </div>

          <Popover open={displayPopover} onOpenChange={setDisplayPopover}>
            <Tooltip>
              <TooltipTrigger asChild>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="header-icon-btn" aria-label="إعدادات العرض" aria-expanded={displayPopover}>
                    <NavigationIcon name="settings" />
                  </Button>
                </PopoverTrigger>
              </TooltipTrigger>
              <TooltipContent dir="rtl">إعدادات العرض</TooltipContent>
            </Tooltip>
            <PopoverContent align="start" className="header-display-popover-content">{displaySettings}</PopoverContent>
          </Popover>
        </div>
      </div>

      <div className="desktop-nav-band">
        <div className="site-container desktop-nav-inner">
          <NavigationMenu value={openMenu} onValueChange={setOpenMenu} dir="rtl" viewport={false}
            className="desktop-nav">
            <NavigationMenuList className="desktop-nav-list">
              <NavigationMenuItem>
                <NavigationMenuLink asChild active={view === "reader"}>
                  <Button variant="ghost" className={cn("nav-trigger", view === "reader" && "selected")} onClick={() => select("reader")}>
                    {homeNavigationItem.icon ? <NavigationIcon name={homeNavigationItem.icon} /> : null}
                    <span>{getNavigationLabel(homeNavigationItem, language)}</span>
                  </Button>
                </NavigationMenuLink>
              </NavigationMenuItem>
              {navigation.map((group) => (
                <NavigationMenuItem key={group.id}>
                  <NavigationMenuTrigger
                    className={cn("nav-trigger", groupActive(group.id) && "selected")}
                    onPointerMove={(event) => event.preventDefault()}
                    onClick={() => setOpenMenu(current => current === group.id ? "" : group.id)}
                  >
                    {group.icon ? <NavigationIcon name={group.icon} /> : null}
                    <span>{getNavigationLabel(group, language)}</span>
                  </NavigationMenuTrigger>
                  <NavigationMenuContent className="desktop-nav-content">
                    <MegaMenu group={group} language={language} onSelect={select} />
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </div>
      </div>
    </header>

    {quickSearch ? <Suspense fallback={null}>
      <QuickSearchCommand open={quickSearch} onOpenChange={setQuickSearch} surahs={surahs}
        onSelectSurah={onSelectSurah} onSelectTafsirSource={onSelectTafsirSource} />
    </Suspense> : null}
  </>;
}
