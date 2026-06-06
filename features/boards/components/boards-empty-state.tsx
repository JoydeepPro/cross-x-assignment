import { LayoutDashboard, Plus } from "lucide-react";

import { AtomButton } from "@/components/atoms";
import { EmptyState } from "@/components/molecules/empty-state";

interface BoardsEmptyStateProps {
  onCreateBoard: () => void;
  className?: string;
}

export function BoardsEmptyState({
  onCreateBoard,
  className,
}: BoardsEmptyStateProps) {
  return (
    <EmptyState
      icon={LayoutDashboard}
      title="No boards yet"
      description="Create your first board to start organizing tasks in columns."
      className={className}
      action={
        <AtomButton type="button" onClick={onCreateBoard}>
          <Plus className="size-4" aria-hidden="true" />
          Create your first board
        </AtomButton>
      }
    />
  );
}
