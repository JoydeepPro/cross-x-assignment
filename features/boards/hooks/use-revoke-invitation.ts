"use client";

import { useCallback } from "react";

import { invitePath } from "@/constants/routes";
import { useBoardMembersStore } from "@/features/boards/stores/board-members-store";
import { getSiteUrl } from "@/lib/utils/site-url";
import { notifyError, notifyInfo, notifySuccess } from "@/lib/notify";

import type { BoardInvitation } from "@/features/boards/types/board-member.types";

export function useRevokeInvitation(boardId: string) {
  const revokeInvitation = useBoardMembersStore((state) => state.revokeInvitation);
  const isSaving = useBoardMembersStore((state) => state.request.status === "saving");

  const revoke = useCallback(
    async (invitationId: string) => {
      const success = await revokeInvitation(boardId, invitationId);

      if (success) {
        notifySuccess("Invitation revoked");
        return true;
      }

      const { request } = useBoardMembersStore.getState();
      notifyError("Could not revoke invitation", {
        description: request.error ?? undefined,
      });
      return false;
    },
    [boardId, revokeInvitation],
  );

  const copyInviteLink = useCallback(async (invitation: BoardInvitation) => {
    const inviteUrl = `${getSiteUrl()}${invitePath(invitation.token)}`;

    try {
      await navigator.clipboard.writeText(inviteUrl);
      notifyInfo("Invite link copied");
    } catch {
      notifyInfo("Invite link", { description: inviteUrl });
    }
  }, []);

  return { revoke, copyInviteLink, isSaving };
}
