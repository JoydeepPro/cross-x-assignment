export type BoardMemberRole = "member";

export type BoardInvitationStatus =
  | "pending"
  | "accepted"
  | "revoked"
  | "expired";

export interface BoardMember {
  id: string;
  boardId: string;
  userId: string;
  role: BoardMemberRole;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  isOwner: boolean;
  createdAt: string;
}

export interface BoardInvitation {
  id: string;
  boardId: string;
  email: string;
  token: string;
  status: BoardInvitationStatus;
  expiresAt: string;
  createdAt: string;
}

export interface InviteMemberResultMember {
  type: "member";
  member: BoardMember;
}

export interface InviteMemberResultInvitation {
  type: "invitation";
  invitation: BoardInvitation;
}

export type InviteMemberResult =
  | InviteMemberResultMember
  | InviteMemberResultInvitation;

export interface AcceptInvitationResult {
  boardId: string;
  memberId?: string;
}
