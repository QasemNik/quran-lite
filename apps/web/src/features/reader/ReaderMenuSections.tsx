import { DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";

export type DisplayMode = "continuous" | "page";

interface DisplayModeMenuSectionProps {
  displayMode: DisplayMode;
  activePage: number;
  onSelect: (mode: DisplayMode) => void;
}

/** Page display choices shared by the desktop footer dropdown and the mobile options menu. */
export function DisplayModeMenuSection({ displayMode, activePage, onSelect }: DisplayModeMenuSectionProps) {
  return (
    <>
      <DropdownMenuLabel>نوع نمایش صفحه</DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={() => onSelect("continuous")}>
        {displayMode === "continuous" ? "✓ " : ""}نمایش کامل سوره
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => onSelect("page")}>
        {displayMode === "page" ? "✓ " : ""}نمایش صفحه فعلی ({activePage})
      </DropdownMenuItem>
    </>
  );
}

interface StudyModeMenuSectionProps {
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onSettings: () => void;
  onBookmarks: () => void;
  onShowAllSurahs: () => void;
}

/** Reader actions shared by the desktop footer dropdown and the mobile options menu. */
export function StudyModeMenuSection({
  isBookmarked, onToggleBookmark, onSettings, onBookmarks, onShowAllSurahs,
}: StudyModeMenuSectionProps) {
  return (
    <>
      <DropdownMenuLabel>أدوات القراءة</DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={onSettings}>إعدادات العرض</DropdownMenuItem>
      <DropdownMenuItem onClick={onToggleBookmark}>{isBookmarked ? "إزالة حفظ السورة" : "حفظ السورة"}</DropdownMenuItem>
      <DropdownMenuItem onClick={onBookmarks}>المحفوظات</DropdownMenuItem>
      <DropdownMenuItem onClick={onShowAllSurahs}>عرض جميع السور</DropdownMenuItem>
    </>
  );
}
