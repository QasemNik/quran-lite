import { useRef, useEffect, useState } from 'react';
import {
  Settings,
  Type,
  Check,
  Plus,
  Minus,
  X,
  Sun,
  Moon,
  Monitor,
  Copy,
  BookOpen,
  ChevronDown,
} from 'lucide-react';
import type { AppSettings, Theme, CopyNumberStyle, CopyReferenceStyle, CopyAyahBracketStyle } from '@/types/quran';
import { Section, Toggle } from '@/components/settings/SettingsPrimitives';
import ThemeSelect from '@/components/ThemeSelect';
import { trapFocus } from '@/lib/focusTrap';
import { QURAN_SCRIPTS } from '@/lib/quranScripts';
import { QURAN_FONTS, getQuranFontFamily } from '@/lib/quranFonts';

interface SettingsPanelProps {
  settings: AppSettings;
  onChange: (settings: AppSettings) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsPanel({ settings, onChange, isOpen, onClose }: SettingsPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const scriptPopupRef = useRef<HTMLDivElement>(null);
  const fontPopupRef = useRef<HTMLDivElement>(null);
  const [scriptPopupRequested, setScriptPopupRequested] = useState(false);
  const [fontPopupRequested, setFontPopupRequested] = useState(false);
  const [fontSizeRequested, setFontSizeRequested] = useState(false);
  const scriptPopupOpen = isOpen && scriptPopupRequested;
  const fontSizeOpen = isOpen && fontSizeRequested;
  const fontPopupOpen = isOpen && fontPopupRequested;

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    (panel as HTMLDivElement & { inert: boolean }).inert = !isOpen;
    if (!isOpen) return;
    panel.scrollTop = 0;
    const releaseFocus = trapFocus(panel, closeButtonRef.current);
    return () => {
      (panel as HTMLDivElement & { inert: boolean }).inert = true;
      releaseFocus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!scriptPopupOpen) return;
    const popup = scriptPopupRef.current;
    const firstChecked = popup?.querySelector<HTMLInputElement>('input[name="quranScript"]:checked');
    (firstChecked ?? popup?.querySelector<HTMLElement>('button, [href], input, [tabindex]:not([tabindex="-1"])'))?.focus();

    const onPointerDown = (event: PointerEvent) => {
      if (!scriptPopupRef.current?.contains(event.target as Node)) {
        setScriptPopupRequested(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setScriptPopupRequested(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [scriptPopupOpen]);

  useEffect(() => {
    if (!fontPopupOpen) return;
    const popup = fontPopupRef.current;
    const firstChecked = popup?.querySelector<HTMLInputElement>('input[name="quranFont"]:checked');
    (firstChecked ?? popup?.querySelector<HTMLElement>('button, [href], input, [tabindex]:not([tabindex="-1"])'))?.focus();

    const onPointerDown = (event: PointerEvent) => {
      if (!fontPopupRef.current?.contains(event.target as Node)) {
        setFontPopupRequested(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setFontPopupRequested(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [fontPopupOpen]);

  const update = (patch: Partial<AppSettings>) => onChange({ ...settings, ...patch });

  const copyStyles: { value: CopyNumberStyle; label: string }[] = [
    { value: 'plain', label: 'رقم عادي: 37' },
    { value: 'brackets', label: 'بين قوسين: ﴿37﴾' },
    { value: 'none', label: 'بدون رقم' },
  ];

  const copyAyahBracketStyles: {
    value: CopyAyahBracketStyle;
    label: string
  }[] = [
      {
        value: 'curly',
        label: 'قوسان معقوفان { }',
      },
      {
        value: 'ornate',
        label: 'القوسان المزخرفان ﴿ ﴾',
      },
      {
        value: 'none',
        label: 'بدون أقواس',
      },
    ];

  const copyReferenceStyles: {
    value: CopyReferenceStyle;
    label: string;
  }[] = [
      {
        value: 'inline',
        label: 'مع النص',
      },
      {
        value: 'wordFootnote',
        label: 'الهامش  في Word',
      },
      {
        value: 'indesignFootnote',
        label: ' الهامش في InDesign',
      },
      {
        value: 'none',
        label: 'بدون مرجع',
      },
    ];

  const selectedScript = QURAN_SCRIPTS.find((script) => script.id === settings.scriptId) ?? QURAN_SCRIPTS[0];
  const selectedFont = QURAN_FONTS.find((font) => font.id === settings.quranFontId) ?? QURAN_FONTS[0];

  return (
    <>
      {isOpen && (
        <div
          className="fixed z-40"
          style={{
            top: 'var(--header-bottom, 0px)',
            bottom: 'var(--footer-height, 0px)',
            left: 0,
            right: 0,
            background: 'var(--overlay)',
          }}
          onClick={onClose}
        />
      )}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal={isOpen}
        aria-hidden={!isOpen}
        aria-label="الإعدادات"
        tabIndex={-1}
        className={`fixed left-0 w-80 bg-(--bg-card) shadow-2xl z-50 flex flex-col transition-transform duration-300 overflow-hidden
           ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{
          top: 'var(--header-bottom, 0px)',
          bottom: 'var(--footer-height, 0px)',
        }}
      >
        <div className="shrink-0 bg-(--bg-card) border-b border-(--border) px-4 py-3 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-(--accent)" />
            <h2 className="text-sm font-semibold">الإعدادات</h2>
          </div>
          <button ref={closeButtonRef} onClick={onClose} aria-label="إغلاق الإعدادات" className="p-1.5 rounded-lg hover:bg-(--border-light) transition-smooth">
            <X className="w-5 h-5 text-(--text-secondary)" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Theme */}
          <Section
            title="المظهر"
            icon={settings.theme === 'system' ? Monitor : settings.theme === 'light' ? Sun : Moon}
          >
            <ThemeSelect
              theme={settings.theme}
              onChange={(theme: Theme) => update({ theme })}
            />
          </Section>

       
          {/* Change Font Size */}
          <section>
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Type className="h-4 w-4 text-(--text-secondary)" />
                <h3 className="text-xs font-semibold uppercase tracking-wide text-(--text-secondary)">
                  حجم النص
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setFontSizeRequested((open) => !open)}
                aria-expanded={fontSizeOpen}
                aria-controls="font-size-panel"
                aria-label={fontSizeOpen ? 'إخفاء حجم النص' : 'إظهار حجم النص'}
                className="rounded-md p-1 text-(--text-secondary) hover:bg-(--border-light) transition-smooth"
              >
                <ChevronDown className={`h-4 w-4 transition-transform ${fontSizeOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {fontSizeOpen && (
              <div id="font-size-panel" className="rounded-xl border border-(--border) bg-(--bg-secondary) p-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => update({ fontSize: Math.max(16, settings.fontSize - 2) })}
                    className="w-10 h-10 rounded-lg border border-var(--border) flex items-center justify-center hover:bg-(--border-light) transition-smooth"
                    aria-label="تصغير حجم النص"
                  >
                    <Minus className="w-4 h-4"/>
                  </button>
                  <div className="flex-1 text-center">
                    <span className="text-2xl font-bold text-(--accent)">{settings.fontSize}</span>
                    <span className="text-xs text-(--text-secondary) mr-1">px</span>
                  </div>
                  <button
                    onClick={() => update({ fontSize: Math.min(56, settings.fontSize + 2) })}
                    className="w-10 h-10 rounded-lg border border-var(--border) flex items-center justify-center hover:bg-(--border-light) transition-smooth"
                    aria-label="تكبير حجم النص"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="mt-2">
                  <input
                    type="range"
                    min={16}
                    max={56}
                    step={2}
                    value={settings.fontSize}
                    onChange={(e) => update({ fontSize: Number(e.target.value) })}
                    className="w-full accent-(--accent)"
                    aria-label="حجم النص"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Brackets around copied ayahs */}
          <Section title="الأقواس" icon={Copy}>
            <p className="text-xs leading-6 text-(--text-secondary) mb-2">
              وضع الآية بين القوسين
            </p>
            <div role="radiogroup" aria-label="نوع أقواس الآية" className="space-y-2">
              {copyAyahBracketStyles.map((option) => {
                const active = settings.copyAyahBracketStyle === option.value;
                return (
                  <label
                    key={option.value}
                    className={`w-full flex items-start gap-3 px-3 py-3 rounded-lg border cursor-pointer transition-smooth ${active
                      ? 'border-(--accent) bg-(--accent)/5'
                      : 'border-(--border) hover:bg-(--bg-secondary)'
                      }`}
                  >
                    <input
                      type="radio"
                      name="copyAyahBracketStyle"
                      value={option.value}
                      checked={active}
                      onChange={() => update({ copyAyahBracketStyle: option.value })}
                      className="mt-1 accent-(--accent)"
                    />
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-medium">
                        {option.label}
                      </span>
                    </span>
                    {active && <Check className="w-4 h-4 mt-0.5 shrink-0 text-(--accent)" />}
                  </label>
                );
              })}
            </div>
          </Section>

          {/* Copy reference placement */}
          <Section title="موضع إدراج مرجع الآية" icon={Copy}>
            <div role="radiogroup" className="space-y-2">
              {copyReferenceStyles.map((option) => {
                const active = settings.copyReferenceStyle === option.value;

                return (
                  <label
                    key={option.value}
                    className={`w-full flex items-start gap-3 px-3 py-3 rounded-lg border cursor-pointer transition-smooth ${active
                      ? 'border-(--accent) bg-(--accent)/5'
                      : 'border-(--border) hover:bg-(--bg-secondary)'
                      }`}
                  >
                    <input
                      type="radio"
                      name="copyReferenceStyle"
                      value={option.value}
                      checked={active}
                      onChange={() => update({ copyReferenceStyle: option.value })}
                      className="mt-1 accent-(--accent)"
                    />
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-medium">{option.label}</span>
                    </span>
                    {active && <Check className="w-4 h-4 mt-0.5 shrink-0 text-(--accent)" />}
                  </label>
                );
              })}
            </div>
          </Section>

          {/* Quran script */}
          <Section title="رسم النص" icon={BookOpen}>
            <div className="relative">
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={scriptPopupOpen}
                aria-controls="quran-script-popup"
                onClick={() => {
                  setFontPopupRequested(false);
                  setScriptPopupRequested((open) => !open);
                }}
                className={`w-full flex items-start gap-3 px-3 py-3 rounded-lg border text-right transition-smooth ${
                  scriptPopupOpen
                    ? 'border-(--accent) bg-(--accent)/5'
                    : 'border-(--border) hover:bg-(--bg-secondary)'
                }`}
              >
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-medium">{selectedScript.name}</span>
                  <span className="mt-0.5 block text-xs text-(--text-secondary)">{selectedScript.hint}</span>
                  <span
                    className="mt-2 block text-base leading-relaxed text-(--text-primary)"
                    dir="rtl"
                    style={{ fontFamily: getQuranFontFamily(settings.quranFontId, selectedScript.id) }}
                  >
                    {selectedScript.preview}
                  </span>
                </span>
                <ChevronDown className={`mt-0.5 h-4 w-4 shrink-0 text-(--text-secondary) transition-transform ${scriptPopupOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </Section>

          {/* Quran font */}
          <Section title="الخط" icon={Type}>
            <div className="relative">
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={fontPopupOpen}
                aria-controls="quran-font-popup"
                onClick={() => {
                  setScriptPopupRequested(false);
                  setFontPopupRequested((open) => !open);
                }}
                className={`w-full flex items-start gap-3 px-3 py-3 rounded-lg border text-right transition-smooth ${
                  fontPopupOpen
                    ? 'border-(--accent) bg-(--accent)/5'
                    : 'border-(--border) hover:bg-(--bg-secondary)'
                }`}
              >
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-medium">{selectedFont.name}</span>
                  <span className="mt-0.5 block text-xs text-(--text-secondary)">{selectedFont.hint}</span>
                  <span
                    className="mt-2 block text-base leading-relaxed text-(--text-primary)"
                    dir="rtl"
                    style={{ fontFamily: getQuranFontFamily(settings.quranFontId, settings.scriptId) }}
                  >
                    {selectedFont.preview}
                  </span>
                </span>
                <ChevronDown className={`mt-0.5 h-4 w-4 shrink-0 text-(--text-secondary) transition-transform ${fontPopupOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </Section>

          {/* Display Numbers */}
          <Section title="رقم الآية عند النسخ" icon={Copy}>
            <div className="space-y-2">
              {copyStyles.map((c) => (
                <button
                key={c.value}
                onClick={() => update({ copyNumberStyle: c.value })}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border transition-smooth ${settings.copyNumberStyle === c.value
                  ? 'border-(--accent) bg-(--accent)/5'
                  : 'border-(--border) hover:bg-(--bg-secondary)'
                }`}
                >
                  <span className="text-sm font-medium">{c.label}</span>
                  {settings.copyNumberStyle === c.value && <Check className="w-4 h-4 text-(--accent)" />}
                </button>
              ))}

              {/* enable/disable numbers */}
              <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-(--border) px-3 py-3">
                <div className="min-w-0">
                  <span className="block text-sm font-medium">
                    إظهار رقم الآية الأخيرة
                  </span>
                  <span className="mt-1 block text-xs text-(--text-secondary)">
                    يظهر الرقم بعد آخر آية كاملة في النص المنسوخ.
                  </span>
                </div>
                <Toggle
                  active={!settings.omitLastAyahNumber}
                  onClick={() => update({ omitLastAyahNumber: !settings.omitLastAyahNumber })}
                  label={settings.omitLastAyahNumber ? 'إظهار' : 'إخفاء'}
                />
              </div>
            </div>
          </Section>

        
          {/* Footer Source */}
          <div className="flex items-center justify-between gap-3
           text-xs text-(--text-secondary)">
            <span dir="ltr" className="shrink-0 tabular-nums">
              v{__APP_VERSION__}
            </span>
            <a
              href="https://tanzil.net"
              target="_blank"
              rel="noreferrer"
              className="inline rounded px-1 -mx-1 text-(--accent-dark)
             dark:bg-[color-mix(in_srgb,var(--accent-light)_15%,transparent)] pine-night:bg-[color-mix(in_srgb,var(--accent-light)_15%,transparent)] lapis-night:bg-[color-mix(in_srgb,var(--accent-light)_15%,transparent)] spiritual-green:bg-[color-mix(in_srgb,var(--accent-light)_15%,transparent)]
             bg-[color-mix(in_srgb,var(--accent)_20%,transparent)]"
            >
              tanzil.net
            </a>
          </div>
        </div>

        {scriptPopupOpen && (
          <div className="fixed inset-0 z-20 flex items-center justify-center p-4" dir="rtl">
            <button
              type="button"
              aria-label="إغلاق قائمة رسم النص"
              className="absolute inset-0"
              style={{ background: 'var(--overlay)' }}
              onClick={() => setScriptPopupRequested(false)}
            />
            <div
              ref={scriptPopupRef}
              id="quran-script-popup"
              role="dialog"
              aria-modal="true"
              aria-label="اختيار رسم النص"
              className="relative z-10 w-full max-w-[18.5rem] rounded-2xl border border-(--border) bg-(--bg-card) p-3 shadow-2xl"
            >
              <div className="mb-2 flex items-center justify-between gap-2 px-1">
                <span className="text-sm font-semibold text-(--text-primary)">رسم النص</span>
                <button
                  type="button"
                  aria-label="إغلاق قائمة رسم النص"
                  onClick={() => setScriptPopupRequested(false)}
                  className="rounded-md p-1 text-(--text-secondary) hover:bg-(--bg-secondary) transition-smooth"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div role="radiogroup" aria-label="رسم النص" className="max-h-[min(60vh,26rem)] space-y-1.5 overflow-y-auto">
                {QURAN_SCRIPTS.map((option) => {
                  const active = settings.scriptId === option.id;
                  return (
                    <label
                      key={option.id}
                      className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 cursor-pointer transition-smooth ${
                        active
                          ? 'border-(--accent) bg-(--accent)/5'
                          : 'border-(--border) hover:bg-(--bg-secondary)'
                      }`}
                    >
                      <input
                        type="radio"
                        name="quranScript"
                        value={option.id}
                        checked={active}
                        onChange={() => {
                          update({ scriptId: option.id });
                          setScriptPopupRequested(false);
                        }}
                        className="mt-1 accent-(--accent)"
                      />
                      <span className="flex-1 min-w-0">
                        <span className="flex items-start justify-between gap-2">
                          <span className="block text-sm font-medium">{option.name}</span>
                          {active && <Check className="h-4 w-4 mt-0.5 shrink-0 text-(--accent)" />}
                        </span>
                        <span className="mt-0.5 block text-xs text-(--text-secondary)">{option.hint}</span>
                        <span
                          className="mt-1.5 block text-sm leading-relaxed text-(--text-primary)"
                          dir="rtl"
                          style={{ fontFamily: getQuranFontFamily(settings.quranFontId, option.id) }}
                        >
                          {option.preview}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {fontPopupOpen && (
          <div className="fixed inset-0 z-20 flex items-center justify-center p-4" dir="rtl">
            <button
              type="button"
              aria-label="إغلاق قائمة الخط"
              className="absolute inset-0"
              style={{ background: 'var(--overlay)' }}
              onClick={() => setFontPopupRequested(false)}
            />
            <div
              ref={fontPopupRef}
              id="quran-font-popup"
              role="dialog"
              aria-modal="true"
              aria-label="اختيار الخط"
              className="relative z-10 w-full max-w-[18.5rem] rounded-2xl border border-(--border) bg-(--bg-card) p-3 shadow-2xl"
            >
              <div className="mb-2 flex items-center justify-between gap-2 px-1">
                <span className="text-sm font-semibold text-(--text-primary)">الخط</span>
                <button
                  type="button"
                  aria-label="إغلاق قائمة الخط"
                  onClick={() => setFontPopupRequested(false)}
                  className="rounded-md p-1 text-(--text-secondary) hover:bg-(--bg-secondary) transition-smooth"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div role="radiogroup" aria-label="الخط" className="max-h-[min(60vh,26rem)] space-y-1.5 overflow-y-auto">
                {QURAN_FONTS.map((option) => {
                  const active = settings.quranFontId === option.id;
                  return (
                    <label
                      key={option.id}
                      className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 cursor-pointer transition-smooth ${
                        active
                          ? 'border-(--accent) bg-(--accent)/5'
                          : 'border-(--border) hover:bg-(--bg-secondary)'
                      }`}
                    >
                      <input
                        type="radio"
                        name="quranFont"
                        value={option.id}
                        checked={active}
                        onChange={() => {
                          update({ quranFontId: option.id });
                          setFontPopupRequested(false);
                        }}
                        className="mt-1 accent-(--accent)"
                      />
                      <span className="flex-1 min-w-0">
                        <span className="flex items-start justify-between gap-2">
                          <span className="block text-sm font-medium">{option.name}</span>
                          {active && <Check className="h-4 w-4 mt-0.5 shrink-0 text-(--accent)" />}
                        </span>
                        <span className="mt-0.5 block text-xs text-(--text-secondary)">{option.hint}</span>
                        <span
                          className="mt-1.5 block text-sm leading-relaxed text-(--text-primary)"
                          dir="rtl"
                          style={{ fontFamily: getQuranFontFamily(option.id, settings.scriptId) }}
                        >
                          {option.preview}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
