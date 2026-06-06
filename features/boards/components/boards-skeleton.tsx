import { CardGridSkeleton } from "@/components/feedback";

interface BoardsSkeletonProps {
  count?: number;
  className?: string;
}

export function BoardsSkeleton({ count = 6, className }: BoardsSkeletonProps) {
  return (
    <CardGridSkeleton
      count={count}
      className={className}
      label="Loading boards"
    />
  );
}
