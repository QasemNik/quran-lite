interface SettingsPanelProps {
  fontSize: number;
  theme: "light" | "dark";
  onFontSizeChange: (size: number) => void;
  onThemeChange: (theme: "light" | "dark") => void;
  onClose: () => void;
}

export function SettingsPanel({
  fontSize,
  theme,
  onFontSizeChange,
  onThemeChange,
  onClose,
}: SettingsPanelProps) {
  return (
    <section className="card" aria-label="Settings">
      <h2 className="section-title">تنظیمات</h2>
      <div className="settings-row">
        <label className="setting">
          <span>اندازه متن</span>
          <input
            type="range"
            min={18}
            max={44}
            step={2}
            value={fontSize}
            onChange={(event) => onFontSizeChange(Number(event.target.value))}
          />
        </label>
        <label className="setting">
          <span>تم</span>
          <select
            value={theme}
            onChange={(event) => onThemeChange(event.target.value as "light" | "dark")}
          >
            <option value="light">روشن</option>
            <option value="dark">تاریک</option>
          </select>
        </label>
        <button className="icon-button" type="button" onClick={onClose}>بستن</button>
      </div>
    </section>
  );
}
