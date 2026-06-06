"use client";

import { useCallback } from "react";

import { useBoardMembersStore } from "@/features/boards/stores/board-members-store";
import { notifyError, notifySuccess } from "@/lib/notify";

export function useRemoveMember(boardId: string) {
  const removeMember = useBoardMembersStore((state) => state.removeMember);
  const isSaving = useBoardMembersStore((state) => state.request.status === "saving");

  const remove = useCallback(
    async (userId: string) => {
      const success = await removeMember(boardId, userId);

      if (success) {
        notifySuccess("Member removed");
        return true;
      }

      const { request } = useBoardMembersStore.getState();
      notifyError("Could not remove member", {
        description: request.error ?? undefined,
      });
      return false;
    },
    [boardId, removeMember],
  );

  return { remove, isSaving };
}
