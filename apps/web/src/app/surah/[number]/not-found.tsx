import Link from "next/link";

export default function SurahNotFound() {
  return (
    <main className="surah-seo-page" dir="rtl" lang="ar">
      <section className="surah-seo-article">
        <h1>السورة غير موجودة</h1>
        <p>لم نعثر على السورة المطلوبة. تحقق من رقم السورة ثم حاول مرة أخرى.</p>
        <Link href="/surah">العودة إلى فهرس السور</Link>
      </section>
    </main>
  );
}
