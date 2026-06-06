import { Skeleton, SkeletonGroup } from "@/components/atoms/skeleton";
import { cn } from "@/lib/utils/cn";

export interface CardGridSkeletonProps {
  count?: number;
  className?: string;
  label?: string;
}

export function CardGridSkeleton({
  count = 6,
  className,
  label = "Loading items",
}: CardGridSkeletonProps) {
  return (
    <SkeletonGroup
      label={label}
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-xl border bg-card p-5 shadow-sm"
        >
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="mt-3 h-4 w-full opacity-70" />
          <Skeleton className="mt-2 h-4 w-4/5 opacity-70" />
          <Skeleton className="mt-6 h-3 w-1/3 opacity-50" />
        </div>
      ))}
    </SkeletonGroup>
  );
}
