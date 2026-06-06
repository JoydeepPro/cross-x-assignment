import { Skeleton, SkeletonGroup } from "@/components/atoms/skeleton";
import {
  KANBAN_COLUMN_WIDTH,
  KANBAN_SCROLL_AREA,
} from "@/constants/kanban-layout";
import { cn } from "@/lib/utils/cn";

export interface KanbanBoardSkeletonProps {
  columnCount?: number;
  className?: string;
}

export function KanbanBoardSkeleton({
  columnCount = 3,
  className,
}: KanbanBoardSkeletonProps) {
  return (
    <SkeletonGroup
      label="Loading board"
      className={cn("flex min-h-0 flex-1 flex-col overflow-hidden", className)}
    >
      <div className="shrink-0 border-b px-4 py-6 sm:px-8">
        <Skeleton className="mb-4 h-8 w-32" />
        <Skeleton className="h-8 w-64 max-w-full" />
        <Skeleton className="mt-2 h-4 w-96 max-w-full opacity-70" />
      </div>

      <div className={cn(KANBAN_SCROLL_AREA, "kanban-scrollbar py-4")}>
        {Array.from({ length: columnCount }).map((_, index) => (
          <div
            key={index}
            className={cn(
              "flex h-full flex-col rounded-xl bg-muted/40 p-4",
              KANBAN_COLUMN_WIDTH,
            )}
          >
            <Skeleton className="h-5 w-24" />
            <div className="mt-6 space-y-3">
              <Skeleton rounded="lg" className="h-20 opacity-60" />
              <Skeleton rounded="lg" className="h-20 opacity-60" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonGroup>
  );
}
