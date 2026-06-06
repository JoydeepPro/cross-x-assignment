"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { AtomButton } from "@/components/atoms";
import { BoardHeader } from "@/components/organisms/board-header";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { InviteMemberDialog } from "@/features/boards/components/invite-member-dialog";
import { useBoardMembers } from "@/features/boards/hooks/use-board-members";
import { cn } from "@/lib/utils/cn";

import type { Assignee } from "@/components/types/design-system.types";
import type { Board } from "@/features/boards/types/board.types";

interface BoardDetailHeaderProps {
  board: Board;
  className?: string;
}

function memberDisplayName(member: {
  fullName: string | null;
  email: string;
}): string {
  return member.fullName?.trim() || member.email;
}

export function BoardDetailHeader({ board, className }: BoardDetailHeaderProps) {
  const { user } = useAuth();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const { members, pendingInvites, isLoading } = useBoardMembers(board.id, board.userId);

  const isOwner = user?.id === board.userId;

  const memberAvatars: Assignee[] = useMemo(
    () =>
      members.map((member) => ({
        id: member.userId,
        name: memberDisplayName(member),
        avatarUrl: member.avatarUrl,
        email: member.email,
      })),
    [members],
  );

  return (
    <div className={cn("border-b bg-background", className)}>
      <div className="px-4 pt-4 sm:px-8">
        <AtomButton
          asChild
          variant="ghost"
          size="sm"
          className="mb-2 text-muted-foreground"
        >
          <Link href={ROUTES.boards}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to boards
          </Link>
        </AtomButton>
      </div>

      <BoardHeader
        board={{
          id: board.id,
          title: board.title,
          description: board.description,
        }}
        members={memberAvatars}
        onShare={() => setIsShareOpen(true)}
      />

      <InviteMemberDialog
        board={board}
        open={isShareOpen}
        onOpenChange={setIsShareOpen}
        isOwner={isOwner}
        currentUserId={user?.id}
        members={members}
        pendingInvites={pendingInvites}
        isLoadingMembers={isLoading}
      />
    </div>
  );
}
