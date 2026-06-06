export interface Board {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBoardInput {
  title: string;
  description?: string | null;
}

export interface UpdateBoardInput {
  title?: string;
  description?: string | null;
}
