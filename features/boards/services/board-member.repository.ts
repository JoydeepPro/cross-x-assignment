import {
  mapBoardInvitationRow,
  mapBoardMemberRow,
  mapInviteMemberResult,
  mapOwnerAsMember,
  type BoardInvitationRow,
  type BoardMemberRow,
  type ProfileRow,
} from "@/features/boards/services/board-member.mapper";
import { createClient } from "@/lib/supabase/client";

import type {
  AcceptInvitationResult,
  BoardInvitation,
  BoardMember,
  InviteMemberResult,
} from "@/features/boards/types/board-member.types";

export interface BoardMemberRepository {
  fetchMembers(boardId: string, ownerId: string): Promise<BoardMember[]>;
  fetchPendingInvites(boardId: string): Promise<BoardInvitation[]>;
  inviteByEmail(boardId: string, email: string): Promise<InviteMemberResult>;
  removeMember(boardId: string, userId: string): Promise<void>;
  revokeInvitation(invitationId: string): Promise<void>;
  acceptInvitation(token: string): Promise<AcceptInvitationResult>;
}

export const boardMemberRepository: BoardMemberRepository = {
  async fetchMembers(boardId, ownerId) {
    const supabase = createClient();

    const [ownerResult, membersResult] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, email, full_name, avatar_url")
        .eq("id", ownerId)
        .maybeSingle(),
      supabase
        .from("board_members")
        .select("id, board_id, user_id, role, created_at")
        .eq("board_id", boardId)
        .order("created_at", { ascending: true }),
    ]);

    if (ownerResult.error) {
      throw new Error(ownerResult.error.message);
    }

    if (membersResult.error) {
      throw new Error(membersResult.error.message);
    }

    const memberRows = membersResult.data ?? [];
    const memberUserIds = memberRows.map((row) => row.user_id);

    let profilesById = new Map<string, ProfileRow>();

    if (memberUserIds.length > 0) {
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, email, full_name, avatar_url")
        .in("id", memberUserIds);

      if (profilesError) {
        throw new Error(profilesError.message);
      }

      profilesById = new Map(
        (profiles ?? []).map((profile) => [profile.id, profile as ProfileRow]),
      );
    }

    const members: BoardMember[] = [];

    if (ownerResult.data) {
      members.push(
        mapOwnerAsMember(boardId, ownerResult.data as ProfileRow),
      );
    }

    for (const row of memberRows) {
      const profile = profilesById.get(row.user_id);
      members.push(
        mapBoardMemberRow({
          ...(row as BoardMemberRow),
          profiles: profile
            ? {
                email: profile.email,
                full_name: profile.full_name,
                avatar_url: profile.avatar_url,
              }
            : null,
        }),
      );
    }

    return members;
  },

  async fetchPendingInvites(boardId) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("board_invitations")
      .select("*")
      .eq("board_id", boardId)
      .eq("status", "pending")
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return (data as BoardInvitationRow[]).map(mapBoardInvitationRow);
  },

  async inviteByEmail(boardId, email) {
    const supabase = createClient();
    const { data, error } = await supabase.rpc("invite_board_member", {
      p_board_id: boardId,
      p_email: email,
    });

    if (error) {
      throw new Error(error.message);
    }

    return mapInviteMemberResult(data as unknown as Parameters<typeof mapInviteMemberResult>[0]);
  },

  async removeMember(boardId, userId) {
    const supabase = createClient();
    const { error } = await supabase.rpc("remove_board_member", {
      p_board_id: boardId,
      p_user_id: userId,
    });

    if (error) {
      throw new Error(error.message);
    }
  },

  async revokeInvitation(invitationId) {
    const supabase = createClient();
    const { error } = await supabase.rpc("revoke_board_invitation", {
      p_invitation_id: invitationId,
    });

    if (error) {
      throw new Error(error.message);
    }
  },

  async acceptInvitation(token) {
    const supabase = createClient();
    const { data, error } = await supabase.rpc("accept_board_invitation", {
      p_token: token,
    });

    if (error) {
      throw new Error(error.message);
    }

    const payload = data as { board_id: string; member_id?: string };

    return {
      boardId: payload.board_id,
      memberId: payload.member_id,
    };
  },
};
