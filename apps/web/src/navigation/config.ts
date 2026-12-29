export type View = "reader" | "surahs" | "search" | "tafsir";

export type NavigationStatus = "available" | "planned";
export type NavigationIcon =
  | "home" | "book" | "layers" | "tafsir" | "moon" | "library" | "scale" | "media"
  | "search" | "settings" | "globe" | "bookmark";
export type NavigationLanguage = "ar" | "fa" | "en";

export interface NavigationLabel {
  ar: string;
  fa: string;
  en: string;
}

export interface NavigationItem {
  id: string;
  labelKey: string;
  label: NavigationLabel;
  icon?: NavigationIcon;
  destination?: View;
  status: NavigationStatus;
}

export interface NavigationGroup extends NavigationItem {
  columns?: number;
  items: NavigationItem[];
}

function item(
  id: string,
  labelKey: string,
  ar: string,
  fa: string,
  en: string,
  status: NavigationStatus = "planned",
  destination?: View,
  icon?: NavigationIcon,
): NavigationItem {
  return { id, labelKey, label: { ar, fa, en }, status, destination, icon };
}

export const homeNavigationItem: NavigationItem = item(
  "home", "navigation.home", "الرئيسية", "خانه", "Home", "available", "reader", "home",
);

export const navigation: NavigationGroup[] = [
  {
    ...item("quran", "navigation.quran", "القرآن", "قرآن", "Quran", "available", "reader", "book"),
    columns: 3,
    items: [
      item("surahs", "navigation.surahs", "فهرس السور", "فهرست سوره‌ها", "Surah index", "available", "surahs", "book"),
      item("pages", "navigation.pages", "صفحات المصحف", "صفحه‌های مصحف", "Mushaf pages"),
      item("script", "navigation.script", "الرسم القرآني", "رسم‌الخط قرآن", "Quranic script"),
      item("editions", "navigation.editions", "طبعات المصحف", "نسخه‌های مصحف", "Mushaf editions"),
      item("search", "navigation.search", "البحث في القرآن", "جستجوی قرآن", "Quran search", "available", "search", "search"),
    ],
  },
  {
    ...item("sciences", "navigation.sciences", "علوم القرآن", "علوم قرآن", "Quranic sciences", "planned", undefined, "layers"),
    columns: 3,
    items: [
      item("seven-readings", "navigation.sevenReadings", "القراءات السبع", "قرائات هفت‌گانه", "Seven readings", "planned", undefined, "book"),
      item("ten-readings", "navigation.tenReadings", "القراءات العشر", "قرائات ده‌گانه", "Ten readings", "planned", undefined, "book"),
      item("tajwid", "navigation.tajwid", "التجويد", "تجوید", "Tajwid", "planned", undefined, "layers"),
      item("irab", "navigation.irab", "الإعراب", "اعراب", "Grammar"),
      item("morphology", "navigation.morphology", "الصرف والنحو", "صرف و نحو", "Morphology and syntax"),
      item("quranic-sciences", "navigation.quranicSciences", "علوم القرآن", "علوم قرآن", "Quranic sciences"),
    ],
  },
  {
    ...item("tafsir", "navigation.tafsir", "التفسير والترجمة", "تفسیر و ترجمه", "Tafsir and translation", "available", "tafsir", "tafsir"),
    columns: 3,
    items: [
      item("muyassar", "navigation.muyassar", "التفسير الميسّر", "تفسیر ميسّر", "Al-Muyassar", "available", "tafsir"),
      item("jalalayn", "navigation.jalalayn", "تفسير الجلالين", "تفسیر جلالین", "Al-Jalalayn", "available", "tafsir"),
      item("translations", "navigation.translations", "الترجمات", "ترجمه‌ها", "Translations"),
      item("comparison", "navigation.comparison", "مقارنة المصادر", "مقایسه منابع", "Source comparison"),
    ],
  },
  {
    ...item("rulings", "navigation.rulings", "الأدعية والروايات", "ادعیه و روایات", "Supplications and narrations", "planned", undefined, "moon"),
    columns: 3,
    items: [
      item("quranic-hadith", "navigation.quranicHadith", "الأحاديث القرآنية", "احادیث قرآنی", "Quranic hadith"),
      item("surah-virtues", "navigation.surahVirtues", "فضائل السور", "فضائل سوره‌ها", "Surah virtues"),
      item("duas", "navigation.duas", "الأدعية", "دعاها", "Supplications"),
    ],
  },
  {
    ...item("library", "navigation.library", "المكتبة", "کتابخانه", "Library", "planned", undefined, "library"),
    columns: 2,
    items: [
      item("quran-library", "navigation.quranLibrary", "المكتبة القرآنية", "کتابخانه قرآنی", "Quranic library"),
      item("pdfs", "navigation.pdfs", "المصاحف بصيغة PDF", "مصحف‌های PDF", "Mushaf PDFs"),
    ],
  },
  {
    ...item("issues", "navigation.issues", "المسائل والأحكام", "مسائل و احکام", "Rulings and issues", "planned", undefined, "scale"),
    columns: 3,
    items: [
      item("fiqh", "navigation.fiqh", "الأحكام الفقهية", "احکام فقهی", "Fiqh rulings"),
      item("recitation-etiquette", "navigation.etiquette", "آداب التلاوة", "آداب تلاوت", "Recitation etiquette"),
      item("questions", "navigation.questions", "المسائل القرآنية", "مسائل قرآنی", "Quranic questions"),
    ],
  },
  {
    ...item("media", "navigation.media", "الصوت والوسائط", "صوت و رسانه", "Audio and media", "planned", undefined, "media"),
    columns: 2,
    items: [
      item("audio", "navigation.audio", "التلاوات الصوتية", "تلاوت‌های صوتی", "Audio recitations"),
      item("video", "navigation.video", "المرئيات", "ویدیوها", "Videos"),
    ],
  },
];

export function isAvailable(item: NavigationItem): item is NavigationItem & { destination: View } {
  return item.destination !== undefined;
}

export function getNavigationLabel(item: NavigationItem, language: NavigationLanguage = "ar"): string {
  return item.label[language];
}
