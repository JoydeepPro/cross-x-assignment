"use client";

import { useCallback, useEffect } from "react";

import { useBoardMembersStore } from "@/features/boards/stores/board-members-store";

import type {
  BoardInvitation,
  BoardMember,
} from "@/features/boards/types/board-member.types";

const EMPTY_MEMBERS: BoardMember[] = [];
const EMPTY_INVITES: BoardInvitation[] = [];

export function useBoardMembers(boardId: string, ownerId: string) {
  const members = useBoardMembersStore(
    (state) => state.membersByBoardId[boardId] ?? EMPTY_MEMBERS,
  );
  const pendingInvites = useBoardMembersStore(
    (state) => state.invitesByBoardId[boardId] ?? EMPTY_INVITES,
  );
  const request = useBoardMembersStore((state) => state.request);
  const fetchMembers = useBoardMembersStore((state) => state.fetchMembers);

  useEffect(() => {
    void fetchMembers(boardId, ownerId);
  }, [boardId, ownerId, fetchMembers]);

  const refetch = useCallback(() => {
    void fetchMembers(boardId, ownerId);
  }, [boardId, ownerId, fetchMembers]);

  return {
    members,
    pendingInvites,
    isLoading: request.status === "loading",
    isSaving: request.status === "saving",
    error: request.status === "error" ? request.error : null,
    refetch,
  };
}
