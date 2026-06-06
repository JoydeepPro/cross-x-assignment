import type {
  BoardInvitation,
  BoardMember,
  InviteMemberResult,
} from "@/features/boards/types/board-member.types";

export interface BoardMemberRow {
  id: string;
  board_id: string;
  user_id: string;
  role: "member";
  created_at: string;
  profiles: {
    email: string;
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

export interface BoardInvitationRow {
  id: string;
  board_id: string;
  email: string;
  token: string;
  invited_by: string;
  status: "pending" | "accepted" | "revoked" | "expired";
  expires_at: string;
  created_at: string;
}

export interface ProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
}

export function mapBoardMemberRow(
  row: BoardMemberRow,
  isOwner = false,
): BoardMember {
  return {
    id: row.id,
    boardId: row.board_id,
    userId: row.user_id,
    role: row.role,
    email: row.profiles?.email ?? "",
    fullName: row.profiles?.full_name ?? null,
    avatarUrl: row.profiles?.avatar_url ?? null,
    isOwner,
    createdAt: row.created_at,
  };
}

export function mapOwnerAsMember(
  boardId: string,
  profile: ProfileRow,
): BoardMember {
  return {
    id: `owner-${profile.id}`,
    boardId,
    userId: profile.id,
    role: "member",
    email: profile.email,
    fullName: profile.full_name,
    avatarUrl: profile.avatar_url,
    isOwner: true,
    createdAt: "",
  };
}

export function mapBoardInvitationRow(row: BoardInvitationRow): BoardInvitation {
  return {
    id: row.id,
    boardId: row.board_id,
    email: row.email,
    token: row.token,
    status: row.status,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  };
}

interface InviteMemberRpcMember {
  id: string;
  board_id: string;
  user_id: string;
  role: "member";
  email: string;
  full_name: string | null;
  avatar_url: string | null;
}

interface InviteMemberRpcInvitation {
  id: string;
  board_id: string;
  email: string;
  token: string;
  status: BoardInvitation["status"];
  expires_at: string;
  created_at: string;
}

interface InviteMemberRpcPayload {
  type: "member" | "invitation";
  member?: InviteMemberRpcMember;
  invitation?: InviteMemberRpcInvitation;
}

export function mapInviteMemberResult(payload: InviteMemberRpcPayload): InviteMemberResult {
  if (payload.type === "member" && payload.member) {
    const member = payload.member;
    return {
      type: "member",
      member: {
        id: member.id,
        boardId: member.board_id,
        userId: member.user_id,
        role: member.role,
        email: member.email,
        fullName: member.full_name,
        avatarUrl: member.avatar_url,
        isOwner: false,
        createdAt: new Date().toISOString(),
      },
    };
  }

  if (payload.type === "invitation" && payload.invitation) {
    const invitation = payload.invitation;
    return {
      type: "invitation",
      invitation: {
        id: invitation.id,
        boardId: invitation.board_id,
        email: invitation.email,
        token: invitation.token,
        status: invitation.status,
        expiresAt: invitation.expires_at,
        createdAt: invitation.created_at,
      },
    };
  }

  throw new Error("Invalid invite response.");
}
