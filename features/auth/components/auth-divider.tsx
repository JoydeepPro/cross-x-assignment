import { cn } from "@/lib/utils/cn";

interface AuthDividerProps {
  className?: string;
}

export function AuthDivider({ className }: AuthDividerProps) {
  return (
    <div className={cn("relative flex items-center", className)}>
      <div className="grow border-t border-zinc-200 dark:border-zinc-700" />
      <span className="mx-4 shrink-0 text-xs text-zinc-400 dark:text-zinc-500">
        or
      </span>
      <div className="grow border-t border-zinc-200 dark:border-zinc-700" />
    </div>
  );
}
