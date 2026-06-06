"use client";

import { Copy, UserMinus, X } from "lucide-react";
import { useState } from "react";

import { AtomBadge, AtomButton, AtomInput } from "@/components/atoms";
import { UserAvatar } from "@/components/molecules/user-avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useInviteMember } from "@/features/boards/hooks/use-invite-member";
import { useRemoveMember } from "@/features/boards/hooks/use-remove-member";
import { useRevokeInvitation } from "@/features/boards/hooks/use-revoke-invitation";
import { useBoardMembersStore } from "@/features/boards/stores/board-members-store";

import type { Board } from "@/features/boards/types/board.types";
import type {
  BoardInvitation,
  BoardMember,
} from "@/features/boards/types/board-member.types";

interface InviteMemberDialogProps {
  board: Board;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isOwner: boolean;
  currentUserId?: string;
  members: BoardMember[];
  pendingInvites: BoardInvitation[];
  isLoadingMembers?: boolean;
}

function formatExpiry(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function memberDisplayName(member: {
  fullName: string | null;
  email: string;
}): string {
  return member.fullName?.trim() || member.email;
}

export function InviteMemberDialog({
  board,
  open,
  onOpenChange,
  isOwner,
  currentUserId,
  members,
  pendingInvites,
  isLoadingMembers = false,
}: InviteMemberDialogProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { invite, isSaving: isInviting } = useInviteMember(board.id);
  const { remove, isSaving: isRemoving } = useRemoveMember(board.id);
  const { revoke, copyInviteLink, isSaving: isRevoking } =
    useRevokeInvitation(board.id);

  const isSaving = isInviting || isRemoving || isRevoking;

  async function handleInvite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const success = await invite(email);

    if (success) {
      setEmail("");
    } else {
      const request = useBoardMembersStore.getState().request;
      setError(
        request.status === "error" ? request.error : "Could not send invite.",
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share board</DialogTitle>
          <DialogDescription>
            {isOwner
              ? "Invite people by email. Existing users are added instantly; others receive an invite link."
              : "People with access to this board."}
          </DialogDescription>
        </DialogHeader>

        {isOwner ? (
          <form onSubmit={(event) => void handleInvite(event)} className="space-y-4">
            <AtomInput
              label="Email address"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="colleague@example.com"
              disabled={isSaving}
              error={error ?? undefined}
            />
            <AtomButton type="submit" disabled={isSaving} className="w-full">
              {isInviting ? "Inviting…" : "Invite"}
            </AtomButton>
          </form>
        ) : null}

        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground">Members</h3>
          {isLoadingMembers ? (
            <p className="text-sm text-muted-foreground">Loading members…</p>
          ) : members.length === 0 ? (
            <p className="text-sm text-muted-foreground">No members yet.</p>
          ) : (
            <ul className="space-y-2">
              {members.map((member) => (
                <li
                  key={member.userId}
                  className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <UserAvatar
                      user={{
                        id: member.userId,
                        name: memberDisplayName(member),
                        avatarUrl: member.avatarUrl,
                        email: member.email,
                      }}
                      size="sm"
                      showName
                    />
                    {member.isOwner ? (
                      <AtomBadge variant="secondary" size="sm">
                        Owner
                      </AtomBadge>
                    ) : null}
                  </div>
                  {isOwner && !member.isOwner ? (
                    <AtomButton
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 shrink-0 text-destructive hover:text-destructive"
                      disabled={isSaving}
                      aria-label={`Remove ${memberDisplayName(member)}`}
                      onClick={() => void remove(member.userId)}
                    >
                      <UserMinus className="size-4" />
                    </AtomButton>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>

        {isOwner && pendingInvites.length > 0 ? (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-foreground">
              Pending invites
            </h3>
            <ul className="space-y-2">
              {pendingInvites.map((invitation) => (
                <li
                  key={invitation.id}
                  className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{invitation.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Expires {formatExpiry(invitation.expiresAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <AtomButton
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      disabled={isSaving}
                      aria-label={`Copy invite link for ${invitation.email}`}
                      onClick={() => void copyInviteLink(invitation)}
                    >
                      <Copy className="size-4" />
                    </AtomButton>
                    <AtomButton
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 text-destructive hover:text-destructive"
                      disabled={isSaving}
                      aria-label={`Revoke invite for ${invitation.email}`}
                      onClick={() => void revoke(invitation.id)}
                    >
                      <X className="size-4" />
                    </AtomButton>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {!isOwner && currentUserId && board.userId !== currentUserId ? (
          <p className="text-xs text-muted-foreground">
            You are a member of this board. Only the owner can manage sharing.
          </p>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
