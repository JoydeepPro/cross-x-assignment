export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      boards: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      columns: {
        Row: {
          id: string;
          board_id: string;
          title: string;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          board_id: string;
          title: string;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          board_id?: string;
          title?: string;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      tasks: {
        Row: {
          id: string;
          board_id: string;
          column_id: string;
          title: string;
          description: string | null;
          position: number;
          due_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          board_id: string;
          column_id: string;
          title: string;
          description?: string | null;
          position?: number;
          due_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          board_id?: string;
          column_id?: string;
          title?: string;
          description?: string | null;
          position?: number;
          due_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      board_members: {
        Row: {
          id: string;
          board_id: string;
          user_id: string;
          role: Database["public"]["Enums"]["board_member_role"];
          created_at: string;
        };
        Insert: {
          id?: string;
          board_id: string;
          user_id: string;
          role?: Database["public"]["Enums"]["board_member_role"];
          created_at?: string;
        };
        Update: {
          id?: string;
          board_id?: string;
          user_id?: string;
          role?: Database["public"]["Enums"]["board_member_role"];
          created_at?: string;
        };
        Relationships: [];
      };
      board_invitations: {
        Row: {
          id: string;
          board_id: string;
          email: string;
          token: string;
          invited_by: string;
          status: Database["public"]["Enums"]["board_invitation_status"];
          expires_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          board_id: string;
          email: string;
          token?: string;
          invited_by: string;
          status?: Database["public"]["Enums"]["board_invitation_status"];
          expires_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          board_id?: string;
          email?: string;
          token?: string;
          invited_by?: string;
          status?: Database["public"]["Enums"]["board_invitation_status"];
          expires_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_board_owner: {
        Args: { board_uuid: string };
        Returns: boolean;
      };
      is_board_member: {
        Args: { board_uuid: string };
        Returns: boolean;
      };
      lookup_profile_by_email: {
        Args: { p_email: string };
        Returns: Json;
      };
      invite_board_member: {
        Args: { p_board_id: string; p_email: string };
        Returns: Json;
      };
      accept_board_invitation: {
        Args: { p_token: string };
        Returns: Json;
      };
      revoke_board_invitation: {
        Args: { p_invitation_id: string };
        Returns: undefined;
      };
      remove_board_member: {
        Args: { p_board_id: string; p_user_id: string };
        Returns: undefined;
      };
      ensure_profile: {
        Args: Record<string, never>;
        Returns: Database["public"]["Tables"]["profiles"]["Row"];
      };
    };
    Enums: {
      board_member_role: "member";
      board_invitation_status: "pending" | "accepted" | "revoked" | "expired";
    };
    CompositeTypes: Record<string, never>;
  };
}
