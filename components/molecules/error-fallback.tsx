import { AlertCircle, RefreshCw } from "lucide-react";

import { AtomButton } from "@/components/atoms";
import { cn } from "@/lib/utils/cn";

export interface ErrorFallbackProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
  /** Inline for sections; page for full-viewport errors */
  variant?: "inline" | "page";
}

export function ErrorFallback({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try again",
  className,
  variant = "inline",
}: ErrorFallbackProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        "flex flex-col items-center justify-center gap-4 px-6 py-12 text-center",
        variant === "inline" &&
          "rounded-xl border border-destructive/30 bg-destructive/5",
        variant === "page" && "min-h-[50vh] flex-1",
        className,
      )}
    >
      <AlertCircle
        className="size-10 shrink-0 text-destructive"
        aria-hidden="true"
      />

      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">{message}</p>
      </div>

      {onRetry ? (
        <AtomButton type="button" variant="outline" onClick={onRetry}>
          <RefreshCw className="size-4" aria-hidden="true" />
          {retryLabel}
        </AtomButton>
      ) : null}
    </div>
  );
}
