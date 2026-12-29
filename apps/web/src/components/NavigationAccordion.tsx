import { getNavigationLabel, isAvailable, navigation, type NavigationLanguage, type View } from "@/navigation/config";
import { NavigationIcon } from "@/components/NavigationIcon";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function NavigationAccordion({ language, onSelect }: {
  language: NavigationLanguage;
  onSelect: (destination: View) => void;
}) {
  return (
    <Accordion type="single" collapsible className="drawer-accordion" dir="rtl">
      {navigation.map((group) => (
        <AccordionItem value={group.id} key={group.id}>
          <AccordionTrigger className="drawer-accordion-trigger">
            <span className="flex items-center gap-2">
              {group.icon ? <NavigationIcon name={group.icon} /> : null}
              <span>{getNavigationLabel(group, language)}</span>
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <div className="drawer-accordion-items">
              {group.items.map((item) => isAvailable(item) ? (
                <Button variant="ghost" className="drawer-link" key={item.id}
                  onClick={() => onSelect(item.destination)}>
                  <span>{getNavigationLabel(item, language)}</span>
                </Button>
              ) : (
                <span className="drawer-link unavailable" key={item.id} aria-disabled="true">
                  <span>{getNavigationLabel(item, language)}</span>
                  <small>قريباً</small>
                </span>
              ))}
            </div>
            <Separator className="my-2" />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
