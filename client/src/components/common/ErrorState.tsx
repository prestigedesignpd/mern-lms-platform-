import { AlertTriangle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Unable to load data",
  description = "Check that the API server is running and try again.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center border border-rose-200 bg-rose-50/50 px-6 py-10 text-center"
    >
      <div className="mb-3 flex size-11 items-center justify-center bg-rose-100 text-rose-600">
        <AlertTriangle className="size-5" />
      </div>
      <h3 className="text-sm font-extrabold text-foreground">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-muted-foreground">
        {description}
      </p>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="mt-4 h-9 rounded-none bg-white px-4 text-xs font-semibold"
        >
          <RefreshCw className="size-3.5" />
          <span>Retry</span>
        </Button>
      )}
    </div>
  );
}
