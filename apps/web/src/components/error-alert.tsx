import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import type { MeaningfulError } from "@/lib/errorMessages";

interface ErrorAlertProps {
  error: MeaningfulError;
  onRetry?: () => void;
  className?: string;
}

/** Displays a meaningful, localized error using the shadcn Alert primitive. */
export function ErrorAlert({ error, onRetry, className }: ErrorAlertProps) {
  return (
    <Alert variant="destructive" role="alert" className={className}>
      <AlertCircle className="size-4" aria-hidden="true" />
      <AlertTitle>{error.title}</AlertTitle>
      <AlertDescription className="flex flex-wrap items-center gap-2">
        <span>{error.description}</span>
        {onRetry ? (
          <Button variant="outline" size="sm" onClick={onRetry}>
            إعادة المحاولة
          </Button>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
