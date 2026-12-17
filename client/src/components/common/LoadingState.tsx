import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = "Loading data..." }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center border border-border bg-white px-6 py-14 text-center"
    >
      <Loader2 className="size-7 animate-spin text-primary" />
      <p className="mt-3 text-xs font-semibold text-muted-foreground">
        {message}
      </p>
    </div>
  );
}
