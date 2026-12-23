import { useEffect, useState } from "react";
import type { SurahMeta } from "@core/types";
import { ReaderView } from "../features/reader/ReaderView";
import { AdvancedPanel } from "../features/search/AdvancedPanel";
import { SearchPanel } from "../features/search/SearchPanel";
import { SettingsPanel } from "../features/settings/SettingsPanel";
import { SurahMenu } from "../features/surah-menu/SurahMenu";
import { fetchSurahList } from "../lib/data";
import { FALLBACK_SURAHS } from "../lib/constants";
import "../styles/global.css";

type View = "reader" | "surahs" | "search";

export function App() {
  const [surahs, setSurahs] = useState<SurahMeta[]>(FALLBACK_SURAHS);
  const [activeSurah, setActiveSurah] = useState(1);
  const [view, setView] = useState<View>("reader");
  const [fontSize, setFontSize] = useState(28);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [showSettings, setShowSettings] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    fetchSurahList().then(setSurahs).catch(() => undefined);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const copyAyahText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyMessage("آیه کپی شد");
    } catch {
      setCopyMessage("کپی ناموفق بود");
    }
  };

  const navigate = (surahNumber: number) => {
    if (surahNumber < 1 || surahNumber > 114) return;
    setActiveSurah(surahNumber);
    setView("reader");
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <span className="brand">Quran Lite</span>
        <nav className="top-actions" aria-label="Main navigation">
          <button className={`icon-button${view === "reader" ? " active" : ""}`} type="button" onClick={() => setView("reader")}>خواندن</button>
          <button className={`icon-button${view === "surahs" ? " active" : ""}`} type="button" onClick={() => setView("surahs")}>سوره‌ها</button>
          <button className={`icon-button${view === "search" ? " active" : ""}`} type="button" onClick={() => setView("search")}>جستجو</button>
          <button className={`icon-button${showSettings ? " active" : ""}`} type="button" onClick={() => setShowSettings((value) => !value)}>تنظیمات</button>
        </nav>
      </header>

      {copyMessage ? <p className="hint" role="status">{copyMessage}</p> : null}

      {showSettings ? (
        <SettingsPanel
          fontSize={fontSize}
          theme={theme}
          onFontSizeChange={setFontSize}
          onThemeChange={setTheme}
          onClose={() => setShowSettings(false)}
        />
      ) : null}

      {view === "reader" ? (
        <ReaderView surahs={surahs} activeSurah={activeSurah} fontSize={fontSize} onCopy={(text) => void copyAyahText(text)} />
      ) : null}
      {view === "surahs" ? <SurahMenu surahs={surahs} activeSurah={activeSurah} onSelect={navigate} /> : null}
      {view === "search" ? (
        <>
          <SearchPanel surahs={surahs} activeSurah={activeSurah} onNavigate={navigate} />
          <AdvancedPanel surahs={surahs} currentSurah={activeSurah} onNavigate={navigate} />
        </>
      ) : null}
    </div>
  );
}

export default App;
