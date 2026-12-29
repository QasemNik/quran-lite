import { GridLinesHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { DisplayModeMenuSection, StudyModeMenuSection, type DisplayMode } from "@/features/reader/ReaderMenuSections";

interface ReaderMobileOptionsProps {
  displayMode: DisplayMode;
  activePage: number;
  onDisplayModeChange: (mode: DisplayMode) => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onSettings: () => void;
  onBookmarks: () => void;
  onShowAllSurahs: () => void;
  onOpenAyahInfo: () => void;
}

/** Mobile-only menu beside the reader tools trigger for display, study, and ayah info actions. */
export function ReaderMobileOptions({
  displayMode, activePage, onDisplayModeChange,
  isBookmarked, onToggleBookmark, onSettings, onBookmarks, onShowAllSurahs, onOpenAyahInfo,
}: ReaderMobileOptionsProps) {
  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon" className="reader-tools-trigger"
          aria-label="خيارات العرض والقراءة">
          <GridLinesHorizontal aria-hidden="true" size={22} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="reader-mobile-options-menu">
        <DisplayModeMenuSection displayMode={displayMode} activePage={activePage} onSelect={onDisplayModeChange} />
        <DropdownMenuSeparator />
        <StudyModeMenuSection
          isBookmarked={isBookmarked}
          onToggleBookmark={onToggleBookmark}
          onSettings={onSettings}
          onBookmarks={onBookmarks}
          onShowAllSurahs={onShowAllSurahs}
        />
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onOpenAyahInfo}>نمایش اطلاعات آیات</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
