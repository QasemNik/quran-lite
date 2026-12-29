/** User-facing, meaningful Arabic error messages. Raw exceptions stay in the console only. */

export interface MeaningfulError {
  title: string;
  description: string;
}

export function describeError(kind: "surah" | "surah-list" | "tafsir" | "search" | "clipboard", detail?: string): MeaningfulError {
  switch (kind) {
    case "surah":
      return {
        title: "تعذّر تحميل السورة",
        description: detail
          ? `لم نتمكّن من قراءة بيانات ${detail} من ملفات القرآن المحلية. تحقّق من توفر البيانات ثم أعد المحاولة.`
          : "لم نتمكّن من قراءة بيانات السورة من ملفات القرآن المحلية. تحقّق من توفر البيانات ثم أعد المحاولة.",
      };
    case "surah-list":
      return {
        title: "تعذّر تحميل فهرس السور الكامل",
        description: "يتم عرض قائمة محدودة مؤقتاً. أعد تشغيل التطبيق أو تحقّق من ملفات البيانات.",
      };
    case "tafsir":
      return {
        title: "تعذّر تحميل التفسير",
        description: detail
          ? `تعذّر قراءة التفسير لـ ${detail} من المصدر المختار. تأكّد من توفر ملف التفسير ثم أعد المحاولة.`
          : "تعذّر قراءة التفسير من المصدر المختار. تأكّد من توفر ملف التفسير ثم أعد المحاولة.",
      };
    case "search":
      return {
        title: "تعذّر إكمال البحث",
        description: "حدثت مشكلة أثناء قراءة بيانات البحث. جرّب تعديل كلمات البحث أو إعادة المحاولة.",
      };
    case "clipboard":
      return {
        title: "تعذّر نسخ الآية",
        description: "لم يسمح المتصفح بالوصول إلى الحافظة. يمكنك تحديد النص ونسخه يدوياً.",
      };
  }
}
