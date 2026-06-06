import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils/cn";

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
  /** Dashed border variant for list/grid placeholders */
  variant?: "default" | "dashed";
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  variant = "dashed",
}: EmptyStateProps) {
  return (
    <section
      className={cn(
        "flex flex-col items-center justify-center px-6 py-12 text-center sm:py-16",
        variant === "dashed" && "rounded-xl border border-dashed bg-muted/30",
        className,
      )}
      aria-labelledby="empty-state-title"
    >
      <div
        className="flex size-14 items-center justify-center rounded-full bg-muted"
        aria-hidden="true"
      >
        <Icon className="size-7 text-muted-foreground" />
      </div>

      <h2 id="empty-state-title" className="mt-6 text-lg font-semibold">
        {title}
      </h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>

      {action ? <div className="mt-6">{action}</div> : null}
    </section>
  );
}
