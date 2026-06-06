import { cn } from "@/lib/utils/cn";

export interface InlineEmptyHintProps {
  message: string;
  className?: string;
}

/** Compact empty placeholder for lists, columns, and panels. */
export function InlineEmptyHint({ message, className }: InlineEmptyHintProps) {
  return (
    <p
      role="status"
      className={cn(
        "px-2 py-6 text-center text-xs text-muted-foreground",
        className,
      )}
    >
      {message}
    </p>
  );
}
