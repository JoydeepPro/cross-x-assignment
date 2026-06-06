import { Skeleton, SkeletonGroup } from "@/components/atoms/skeleton";
import { cn } from "@/lib/utils/cn";

export interface FormSkeletonProps {
  className?: string;
  label?: string;
}

export function FormSkeleton({
  className,
  label = "Loading form",
}: FormSkeletonProps) {
  return (
    <SkeletonGroup
      label={label}
      className={cn("flex w-full flex-col gap-6", className)}
    >
      <div className="space-y-2 text-center">
        <Skeleton className="mx-auto h-8 w-40" />
        <Skeleton className="mx-auto h-4 w-56 opacity-70" />
      </div>
      <Skeleton rounded="lg" className="h-11 w-full" />
    </SkeletonGroup>
  );
}
