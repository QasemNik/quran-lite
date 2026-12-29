import type { CSSProperties } from "react";
import { getNavigationLabel, isAvailable, type NavigationGroup, type View } from "@/navigation/config";
import { NavigationIcon } from "@/components/NavigationIcon";
import { Button } from "@/components/ui/button";
import { NavigationMenuLink } from "@/components/ui/navigation-menu";
import { Separator } from "@/components/ui/separator";

export function MegaMenu({ group, language, onSelect }: {
  group: NavigationGroup;
  language: "ar" | "fa" | "en";
  onSelect: (destination: View) => void;
}) {
  return (
    <div className="mega-menu" dir="rtl">
      <div className="mega-heading">
        {group.icon ? <NavigationIcon name={group.icon} /> : null}
        <strong>{getNavigationLabel(group, language)}</strong>
      </div>
      <Separator className="my-2" />
      <div className="mega-items" style={{ "--mega-columns": group.columns ?? 3 } as CSSProperties}>
        {group.items.map((item) => isAvailable(item) ? (
          <NavigationMenuLink asChild key={item.id}>
            <Button variant="ghost" className="mega-item-btn" onClick={() => onSelect(item.destination)}>
              <span>{getNavigationLabel(item, language)}</span>
            </Button>
          </NavigationMenuLink>
        ) : (
          <span key={item.id} className="mega-item-unavailable" aria-disabled="true">
            <span>{getNavigationLabel(item, language)}</span>
            <small>قريباً</small>
          </span>
        ))}
      </div>
    </div>
  );
}
