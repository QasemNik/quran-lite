import { getSurahInsight } from "@/lib/surahInsights";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/** Reader side panel: brief surah summary, virtue of reading, and ayah info (always visible). */
export function SurahInsightPanel({ surahNumber, surahName, ayahNumber, juz }: {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  juz?: number;
}) {
  const insight = getSurahInsight(surahNumber);

  return (
    <aside className="reader-side insight-panel" aria-label="معلومات السورة" lang="ar" dir="rtl">
      <div className="insight-panel-bar">
        <p className="insight-panel-label">معلومات السورة</p>
      </div>
      <div id="insight-panel-body" className="insight-panel-body">
        <Card className="insight-card">
          <CardHeader>
            <p className="insight-eyebrow">تفسير قصير</p>
            <CardTitle>{surahName}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="insight-text">{insight.summary}</p>
          </CardContent>
        </Card>

        <Card className="insight-card">
          <CardHeader>
            <p className="insight-eyebrow">فضل قراءة السورة</p>
            <CardTitle>فضيلة السورة</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="insight-text">{insight.virtue}</p>
          </CardContent>
        </Card>

        <Card className="insight-card ayah-info">
          <CardHeader>
            <p className="insight-eyebrow">معلومات الآية</p>
            <CardTitle>الآية المختارة</CardTitle>
          </CardHeader>
          <CardContent>
            <dl>
              <div><dt>السورة</dt><dd>{surahName}</dd></div>
              <div><dt>رقم السورة</dt><dd>{surahNumber}</dd></div>
              <div><dt>الآية</dt><dd>{ayahNumber}</dd></div>
              {juz ? <div><dt>الجزء</dt><dd>{juz}</dd></div> : null}
            </dl>
          </CardContent>
        </Card>
      </div>
    </aside>
  );
}
