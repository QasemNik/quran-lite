import { useEffect, useState } from "react";
import type { SurahMeta } from "@core/types";
import { fetchSurah } from "@/lib/data";
import { fetchTafsirText, isTafsirSourceId, TAFSIR_SOURCES, type TafsirSourceId } from "@/lib/tafsir";
import { describeError } from "@/lib/errorMessages";
import { EntityCombobox } from "@/components/entity-combobox";
import { ErrorAlert } from "@/components/error-alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from "@/components/ui/pagination";
import { Separator } from "@/components/ui/separator";
import { surahOptions } from "@/lib/pickerOptions";

/** Dedicated tafsir/translation view. Uses real bundled Tanzil.net Arabic tafsir texts. */
export function TafsirView({ surahs, activeSurah, sourceId, onSourceChange, onNavigate }: {
  surahs: SurahMeta[];
  activeSurah: number;
  sourceId: TafsirSourceId;
  onSourceChange: (sourceId: TafsirSourceId) => void;
  onNavigate: (surahNumber: number, ayahNumber?: number) => void;
}) {
  const [ayahNumber, setAyahNumber] = useState(1);
  const [text, setText] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [ayahText, setAyahText] = useState<string>("");

  const source = TAFSIR_SOURCES.find(item => item.id === sourceId) ?? TAFSIR_SOURCES[0];
  const meta = surahs[activeSurah - 1];
  const maxAyah = Math.max(1, meta?.numberOfAyahs ?? 1);
  const reference = meta ? `${meta.name} ${activeSurah}:${ayahNumber}` : `السورة ${activeSurah}:${ayahNumber}`;

  useEffect(() => { setAyahNumber(1); }, [activeSurah]);

  useEffect(() => {
    let alive = true;
    fetchSurah(activeSurah).then((editions) => {
      if (!alive) return;
      const ayahs = editions[0]?.ayahs ?? [];
      setAyahText(ayahs.find(a => a.numberInSurah === ayahNumber)?.text ?? "");
    }).catch((reason: unknown) => { if (alive) console.error("Failed to load ayah:", reason); });
    return () => { alive = false; };
  }, [activeSurah, ayahNumber]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    setText(null);
    fetchTafsirText(sourceId, activeSurah, ayahNumber)
      .then((result) => { if (alive) setText(result); })
      .catch((reason: unknown) => {
        if (!alive) return;
        console.error("Failed to load tafsir:", reason);
        setError(describeError("tafsir", reference).description);
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [sourceId, activeSurah, ayahNumber, reloadKey]);

  return (
    <section className="tafsir-page card" aria-label="التفسير والترجمة" dir="rtl">
      <div className="tafsir-page-heading">
        <div>
          <p className="eyebrow">علوم القرآن</p>
          <h1>التفسير والترجمة</h1>
          <p className="muted">نصوص تفسيرية عربية موثقة من حزم Tanzil.net المعتمدة.</p>
        </div>
      </div>

      <Separator className="my-3" />

      <div className="tafsir-page-controls">
        <div className="control-group">
          <span className="control-label">السورة</span>
          <EntityCombobox options={surahOptions(surahs)} value={String(activeSurah)}
            onValueChange={value => onNavigate(Number(value), 1)} label="السورة"
            placeholder={meta?.name || `السورة ${activeSurah}`} />
        </div>
        <label className="control-group">
          <span className="control-label">الآية</span>
          <input className="search-input tafsir-ayah-input" type="number" min={1} max={maxAyah} value={ayahNumber}
            onChange={event => setAyahNumber(Math.min(maxAyah, Math.max(1, Number(event.target.value) || 1)))} />
        </label>
        <div className="control-group">
          <span className="control-label">المصدر</span>
          <EntityCombobox
            options={TAFSIR_SOURCES.map(item => ({ value: item.id, label: item.name }))}
            value={sourceId} onValueChange={value => { if (isTafsirSourceId(value)) onSourceChange(value); }}
            label="مصدر التفسير" placeholder={source.name} />
        </div>
        <Pagination className="tafsir-page-nav" aria-label="التنقل بين الآيات" dir="rtl">
          <PaginationContent>
            <PaginationItem>
              <PaginationLink asChild size="default">
                <Button variant="outline" size="sm" onClick={() => setAyahNumber(v => Math.max(1, v - 1))}
                  disabled={ayahNumber <= 1}>السابقة</Button>
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink asChild size="default">
                <Button variant="outline" size="sm" onClick={() => setAyahNumber(v => Math.min(maxAyah, v + 1))}
                  disabled={ayahNumber >= maxAyah}>التالية</Button>
              </PaginationLink>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>

      <div className="tafsir-page-layout">
        <Card className="tafsir-ayah-card">
          <CardHeader>
            <p className="insight-eyebrow">النص القرآني</p>
            <CardTitle>{meta?.name || `السورة ${activeSurah}`}</CardTitle>
            <CardDescription>الآية {ayahNumber} من {maxAyah}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="tafsir-ayah-text" lang="ar">{ayahText || "جارٍ تحميل الآية…"}</p>
          </CardContent>
        </Card>

        <Card className="tafsir-text-card">
          <CardHeader>
            <p className="insight-eyebrow">التفسير</p>
            <CardTitle>{source.name}</CardTitle>
            <CardDescription>{source.translator} · {source.source}</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? <p className="tafsir-empty">جارٍ تحميل التفسير…</p> : null}
            {error ? <ErrorAlert error={describeError("tafsir", reference)} onRetry={() => setReloadKey(k => k + 1)} /> : null}
            {!loading && !error && text ? <p className="tafsir-full-text">{text}</p> : null}
            {!loading && !error && !text ? <p className="tafsir-empty">لا يوجد تفسير لهذه الآية في المصدر المختار.</p> : null}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
