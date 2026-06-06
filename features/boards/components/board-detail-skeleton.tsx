import { KanbanBoardSkeleton } from "@/components/feedback";

interface BoardDetailSkeletonProps {
  className?: string;
}

export function BoardDetailSkeleton({ className }: BoardDetailSkeletonProps) {
  return <KanbanBoardSkeleton className={className} />;
}
