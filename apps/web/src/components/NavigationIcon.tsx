import {
  BookOpen,
  BookType,
  Bookmark,
  CirclePlay,
  Globe,
  GraduationCap,
  House,
  LibraryBig,
  Mosque,
  Scale,
  Search,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { NavigationIcon as IconName } from "@/navigation/config";

const icons: Record<IconName, LucideIcon> = {
  home: House,
  book: BookOpen,
  layers: GraduationCap,
  tafsir: BookType,
  moon: Mosque,
  library: LibraryBig,
  scale: Scale,
  media: CirclePlay,
  search: Search,
  settings: Settings,
  globe: Globe,
  bookmark: Bookmark,
};

/** Lucide icon used by navigation controls and header actions. */
export function NavigationIcon({ name, className }: { name: IconName; className?: string }) {
  const Icon = icons[name];
  return <Icon className={className ?? "nav-icon"} size={18} strokeWidth={1.8} aria-hidden="true" focusable="false" />;
}
