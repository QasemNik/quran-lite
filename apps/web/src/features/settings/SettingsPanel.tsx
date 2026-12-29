import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";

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
    <section className="card" aria-label="الإعدادات" dir="rtl">
      <h2 className="section-title">الإعدادات</h2>
      <Separator className="my-3" />
      <div className="settings-row">
        <label className="setting flex-col items-start gap-2">
          <span>حجم النص: {fontSize}px</span>
          <Slider value={[fontSize]} min={18} max={44} step={2}
            onValueChange={([value]) => onFontSizeChange(value)} aria-label="حجم نص القرآن" className="w-full" />
        </label>
        <Separator className="my-1" />
        <div className="setting">
          <span>المظهر</span>
          <div className="flex gap-2">
            <Button variant={theme === "light" ? "secondary" : "outline"} size="sm" onClick={() => onThemeChange("light")}>فاتح</Button>
            <Button variant={theme === "dark" ? "secondary" : "outline"} size="sm" onClick={() => onThemeChange("dark")}>داكن</Button>
          </div>
        </div>
        <Separator className="my-1" />
        <Button variant="outline" onClick={onClose}>إغلاق</Button>
      </div>
    </section>
  );
}
