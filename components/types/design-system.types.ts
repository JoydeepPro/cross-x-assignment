export type Size = "sm" | "md" | "lg";

export type DueDateStatus = "overdue" | "due-soon" | "normal" | "none";

export interface Assignee {
  id: string;
  name: string;
  avatarUrl?: string | null;
  email?: string;
}

export interface TaskPreview {
  id: string;
  title: string;
  description?: string | null;
  dueDate?: Date | string | null;
  assignee?: Assignee | null;
  position?: number;
}

export interface ColumnPreview {
  id: string;
  title: string;
  position: number;
  tasks?: TaskPreview[];
}

export interface BoardPreview {
  id: string;
  title: string;
  description?: string | null;
}
