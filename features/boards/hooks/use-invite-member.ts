"use client";

import { useCallback } from "react";

import { invitePath } from "@/constants/routes";
import { useBoardMembersStore } from "@/features/boards/stores/board-members-store";
import { getSiteUrl } from "@/lib/utils/site-url";
import { notifyError, notifySuccess } from "@/lib/notify";

export function useInviteMember(boardId: string) {
  const inviteMember = useBoardMembersStore((state) => state.inviteMember);
  const isSaving = useBoardMembersStore((state) => state.request.status === "saving");

  const invite = useCallback(
    async (email: string) => {
      const trimmed = email.trim();

      if (!trimmed) {
        notifyError("Email is required.");
        return false;
      }

      const result = await inviteMember(boardId, trimmed);

      if (!result) {
        const { request } = useBoardMembersStore.getState();
        notifyError("Could not send invite", {
          description: request.error ?? undefined,
        });
        return false;
      }

      if (result.type === "member") {
        const name = result.member.fullName ?? result.member.email;
        notifySuccess("Member added", { description: `${name} can now access this board.` });
        return true;
      }

      const inviteUrl = `${getSiteUrl()}${invitePath(result.invitation.token)}`;

      try {
        await navigator.clipboard.writeText(inviteUrl);
        notifySuccess("Invite link copied", {
          description: `Share the link with ${result.invitation.email}.`,
        });
      } catch {
        notifySuccess("Invitation created", {
          description: inviteUrl,
        });
      }

      return true;
    },
    [boardId, inviteMember],
  );

  return { invite, isSaving };
}
