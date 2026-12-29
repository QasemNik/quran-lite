import { Bookmark, BookmarkCheck, Download, EllipsisVertical, Printer, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export interface ReaderActionHandlers {
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onPrint: () => void;
  onShare: () => void;
  onDownload: () => void;
}

interface ReaderActionButtonsProps extends ReaderActionHandlers {
  variant?: "toolbar" | "drawer";
}

/** Surah action controls, shared by the desktop toolbar menu and the mobile navigation drawer. */
export function ReaderActionButtons({
  variant = "toolbar",
  isBookmarked,
  onToggleBookmark,
  onPrint,
  onShare,
  onDownload,
}: ReaderActionButtonsProps) {
  const bookmarkLabel = isBookmarked ? "إزالة حفظ السورة" : "حفظ السورة";

  if (variant === "drawer") {
    return (
      <div className="drawer-reader-actions" role="group" aria-label="إجراءات السورة">
        <Button type="button" variant="ghost" className="drawer-reader-action" onClick={onPrint}>
          <Printer aria-hidden="true" />
          <span>طباعة السورة</span>
        </Button>
        <Button type="button" variant="ghost" className="drawer-reader-action" onClick={onDownload}>
          <Download aria-hidden="true" />
          <span>تنزيل نص السورة</span>
        </Button>
        <Button type="button" variant="ghost" className="drawer-reader-action" onClick={onShare}>
          <Share2 aria-hidden="true" />
          <span>مشاركة الآية المحددة</span>
        </Button>
        <Button type="button" variant="ghost" className="drawer-reader-action"
          onClick={onToggleBookmark} aria-pressed={isBookmarked}>
          {isBookmarked ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
          <span>{bookmarkLabel}</span>
        </Button>
      </div>
    );
  }

  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon" className="reader-action-trigger" aria-label="أدوات السورة">
          <EllipsisVertical aria-hidden="true" size={22} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="reader-action-menu">
        <DropdownMenuLabel>أدوات السورة</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onPrint}>
          <Printer aria-hidden="true" />
          <span>طباعة السورة</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onDownload}>
          <Download aria-hidden="true" />
          <span>تنزيل نص السورة</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onShare}>
          <Share2 aria-hidden="true" />
          <span>مشاركة الآية المحددة</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onToggleBookmark}>
          {isBookmarked ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
          <span>{bookmarkLabel}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
