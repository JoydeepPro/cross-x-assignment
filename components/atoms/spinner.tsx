import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils/cn";

import type { Size } from "@/components/types/design-system.types";

export interface SpinnerProps {
  size?: Size;
  label?: string;
  className?: string;
}

const sizeClasses: Record<Size, string> = {
  sm: "size-4",
  md: "size-6",
  lg: "size-8",
};

export function Spinner({
  size = "md",
  label = "Loading",
  className,
}: SpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn("inline-flex items-center justify-center", className)}
    >
      <Loader2
        className={cn("animate-spin text-muted-foreground", sizeClasses[size])}
        aria-hidden="true"
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}
