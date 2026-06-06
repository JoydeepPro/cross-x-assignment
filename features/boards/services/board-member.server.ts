import {
  mapBoardInvitationRow,
  mapBoardMemberRow,
  mapOwnerAsMember,
  type BoardInvitationRow,
  type BoardMemberRow,
  type ProfileRow,
} from "@/features/boards/services/board-member.mapper";
import { createClient } from "@/lib/supabase/server";

import type {
  BoardInvitation,
  BoardMember,
} from "@/features/boards/types/board-member.types";

export interface BoardMembersData {
  members: BoardMember[];
  pendingInvites: BoardInvitation[];
}

export async function getServerBoardMembers(
  boardId: string,
  ownerId: string,
): Promise<BoardMembersData> {
  const supabase = await createClient();

  const [ownerResult, membersResult, invitesResult] = await Promise.all([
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
    supabase
      .from("board_invitations")
      .select("*")
      .eq("board_id", boardId)
      .eq("status", "pending")
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false }),
  ]);

  if (ownerResult.error) {
    throw new Error(ownerResult.error.message);
  }

  if (membersResult.error) {
    throw new Error(membersResult.error.message);
  }

  if (invitesResult.error) {
    throw new Error(invitesResult.error.message);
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

  return {
    members,
    pendingInvites: (invitesResult.data as BoardInvitationRow[]).map(
      mapBoardInvitationRow,
    ),
  };
}
