import { MoreHorizontal, Plus, Users } from "lucide-react";

import { AtomButton } from "@/components/atoms/button";
import { UserAvatar } from "@/components/molecules/user-avatar";
import { cn } from "@/lib/utils/cn";

import type { Assignee, BoardPreview } from "@/components/types/design-system.types";

export interface BoardHeaderProps {
  board: BoardPreview;
  currentUser?: Assignee | null;
  members?: Assignee[];
  onAddColumn?: () => void;
  onOpenMenu?: () => void;
  onShare?: () => void;
  className?: string;
}

const MAX_VISIBLE_MEMBERS = 4;

export function BoardHeader({
  board,
  currentUser,
  members = [],
  onAddColumn,
  onOpenMenu,
  onShare,
  className,
}: BoardHeaderProps) {
  const visibleMembers = members.slice(0, MAX_VISIBLE_MEMBERS);
  const overflowCount = Math.max(members.length - MAX_VISIBLE_MEMBERS, 0);

  return (
    <header
      className={cn(
        "flex flex-col gap-4 border-b bg-background px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-xl font-semibold tracking-tight sm:text-2xl">
          {board.title}
        </h1>
        {board.description ? (
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {board.description}
          </p>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {members.length > 0 ? (
          <div className="flex items-center -space-x-2">
            {visibleMembers.map((member) => (
              <div
                key={member.id}
                className="rounded-full ring-2 ring-background"
              >
                <UserAvatar user={member} size="sm" />
              </div>
            ))}
            {overflowCount > 0 ? (
              <span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-medium ring-2 ring-background">
                +{overflowCount}
              </span>
            ) : null}
          </div>
        ) : currentUser ? (
          <UserAvatar user={currentUser} size="md" showName />
        ) : null}

        {onShare ? (
          <AtomButton
            type="button"
            variant="outline"
            size="sm"
            onClick={onShare}
          >
            <Users className="size-4" aria-hidden="true" />
            Share
          </AtomButton>
        ) : null}

        {onAddColumn ? (
          <AtomButton
            type="button"
            variant="outline"
            size="sm"
            onClick={onAddColumn}
            className="hidden sm:inline-flex"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add column
          </AtomButton>
        ) : null}

        {onOpenMenu ? (
          <AtomButton
            type="button"
            variant="ghost"
            size="icon"
            onClick={onOpenMenu}
            aria-label="Board options"
          >
            <MoreHorizontal className="size-4" />
          </AtomButton>
        ) : null}
      </div>
    </header>
  );
}
