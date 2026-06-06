import { create } from "zustand";

import { boardMemberRepository } from "@/features/boards/services/board-member.repository";
import {
  errorState,
  initialRequestState,
  loadingState,
  savingState,
  successState,
  type RequestState,
} from "@/stores/types/store.types";

import type {
  BoardInvitation,
  BoardMember,
  InviteMemberResult,
} from "@/features/boards/types/board-member.types";

interface BoardMembersState {
  membersByBoardId: Record<string, BoardMember[]>;
  invitesByBoardId: Record<string, BoardInvitation[]>;
  request: RequestState;
  fetchMembers: (boardId: string, ownerId: string) => Promise<void>;
  inviteMember: (boardId: string, email: string) => Promise<InviteMemberResult | null>;
  removeMember: (boardId: string, userId: string) => Promise<boolean>;
  revokeInvitation: (boardId: string, invitationId: string) => Promise<boolean>;
  reset: () => void;
}

export const useBoardMembersStore = create<BoardMembersState>((set) => ({
  membersByBoardId: {},
  invitesByBoardId: {},
  request: initialRequestState,

  async fetchMembers(boardId, ownerId) {
    set({ request: loadingState() });

    try {
      const [members, pendingInvites] = await Promise.all([
        boardMemberRepository.fetchMembers(boardId, ownerId),
        boardMemberRepository.fetchPendingInvites(boardId).catch(() => []),
      ]);

      set((state) => ({
        membersByBoardId: { ...state.membersByBoardId, [boardId]: members },
        invitesByBoardId: {
          ...state.invitesByBoardId,
          [boardId]: pendingInvites,
        },
        request: successState(),
      }));
    } catch (error) {
      set({
        request: errorState(
          error instanceof Error ? error.message : "Failed to load members.",
        ),
      });
    }
  },

  async inviteMember(boardId, email) {
    set({ request: savingState() });

    try {
      const result = await boardMemberRepository.inviteByEmail(boardId, email);

      if (result.type === "member") {
        set((state) => {
          const existing = state.membersByBoardId[boardId] ?? [];
          const withoutDuplicate = existing.filter(
            (member) => member.userId !== result.member.userId,
          );

          return {
            membersByBoardId: {
              ...state.membersByBoardId,
              [boardId]: [...withoutDuplicate, result.member],
            },
            request: successState(),
          };
        });
      } else {
        set((state) => {
          const existing = state.invitesByBoardId[boardId] ?? [];
          const withoutDuplicate = existing.filter(
            (invite) => invite.id !== result.invitation.id,
          );

          return {
            invitesByBoardId: {
              ...state.invitesByBoardId,
              [boardId]: [result.invitation, ...withoutDuplicate],
            },
            request: successState(),
          };
        });
      }

      return result;
    } catch (error) {
      set({
        request: errorState(
          error instanceof Error ? error.message : "Failed to send invite.",
        ),
      });
      return null;
    }
  },

  async removeMember(boardId, userId) {
    set({ request: savingState() });

    try {
      await boardMemberRepository.removeMember(boardId, userId);

      set((state) => ({
        membersByBoardId: {
          ...state.membersByBoardId,
          [boardId]: (state.membersByBoardId[boardId] ?? []).filter(
            (member) => member.userId !== userId,
          ),
        },
        request: successState(),
      }));

      return true;
    } catch (error) {
      set({
        request: errorState(
          error instanceof Error ? error.message : "Failed to remove member.",
        ),
      });
      return false;
    }
  },

  async revokeInvitation(boardId, invitationId) {
    set({ request: savingState() });

    try {
      await boardMemberRepository.revokeInvitation(invitationId);

      set((state) => ({
        invitesByBoardId: {
          ...state.invitesByBoardId,
          [boardId]: (state.invitesByBoardId[boardId] ?? []).filter(
            (invite) => invite.id !== invitationId,
          ),
        },
        request: successState(),
      }));

      return true;
    } catch (error) {
      set({
        request: errorState(
          error instanceof Error ? error.message : "Failed to revoke invitation.",
        ),
      });
      return false;
    }
  },

  reset() {
    set({
      membersByBoardId: {},
      invitesByBoardId: {},
      request: initialRequestState,
    });
  },
}));
