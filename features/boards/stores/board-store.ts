import { create } from "zustand";

import { seedDefaultColumnsClient } from "@/features/columns/services/column-seed.client";
import { columnRepository } from "@/features/columns/services/column.repository";
import { boardRepository } from "@/features/boards/services/board.repository";
import {
  errorState,
  initialRequestState,
  loadingState,
  savingState,
  successState,
} from "@/stores/types/store.types";
import { createOptimisticId } from "@/stores/utils/optimistic";

import type { Board, CreateBoardInput, UpdateBoardInput } from "@/features/boards/types/board.types";
import type { Column, CreateColumnInput, UpdateColumnInput } from "@/features/columns/types/column.types";
import type { RequestState } from "@/stores/types/store.types";

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

export interface BoardStoreState {
  boards: Board[];
  activeBoardId: string | null;
  columns: Column[];
  listRequest: RequestState;
  detailRequest: RequestState;
  columnRequest: RequestState;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export interface BoardStoreActions {
  // Sync
  hydrateBoards: (boards: Board[]) => void;
  setActiveBoardId: (boardId: string | null) => void;
  resetColumns: () => void;

  // Boards — async
  fetchBoards: () => Promise<void>;
  fetchBoard: (boardId: string) => Promise<void>;
  createBoard: (input: CreateBoardInput) => Promise<Board | null>;
  updateBoard: (boardId: string, input: UpdateBoardInput) => Promise<Board | null>;
  deleteBoard: (boardId: string) => Promise<boolean>;

  // Columns — async
  fetchColumns: (boardId: string) => Promise<void>;
  createColumn: (input: CreateColumnInput) => Promise<Column | null>;
  updateColumn: (columnId: string, input: UpdateColumnInput) => Promise<Column | null>;
  deleteColumn: (columnId: string) => Promise<boolean>;
  reorderColumns: (boardId: string, orderedColumnIds: string[]) => Promise<boolean>;
}

export type BoardStore = BoardStoreState & BoardStoreActions;

const initialState: BoardStoreState = {
  boards: [],
  activeBoardId: null,
  columns: [],
  listRequest: initialRequestState,
  detailRequest: initialRequestState,
  columnRequest: initialRequestState,
};

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useBoardStore = create<BoardStore>()((set, get) => ({
  ...initialState,

  hydrateBoards: (boards) =>
    set({ boards, listRequest: successState() }),

  setActiveBoardId: (boardId) => set({ activeBoardId: boardId }),

  resetColumns: () => set({ columns: [] }),

  fetchBoards: async () => {
    set({ listRequest: loadingState() });

    try {
      const boards = await boardRepository.fetchAll();
      set({ boards, listRequest: successState() });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch boards.";
      set({ listRequest: errorState(message) });
    }
  },

  fetchBoard: async (boardId) => {
    set({ detailRequest: loadingState(), activeBoardId: boardId });

    try {
      const board = await boardRepository.fetchById(boardId);

      if (!board) {
        set({ detailRequest: errorState("Board not found.") });
        return;
      }

      set((state) => ({
        boards: state.boards.some((item) => item.id === board.id)
          ? state.boards.map((item) => (item.id === board.id ? board : item))
          : [...state.boards, board],
        detailRequest: successState(),
      }));

      await get().fetchColumns(boardId);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch board.";
      set({ detailRequest: errorState(message) });
    }
  },

  createBoard: async (input) => {
    set({ listRequest: savingState() });

    try {
      const board = await boardRepository.create(input);
      const columns = await seedDefaultColumnsClient(board.id);

      set((state) => ({
        boards: [board, ...state.boards],
        activeBoardId: board.id,
        columns,
        listRequest: successState(),
      }));
      return board;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create board.";
      set({ listRequest: errorState(message) });
      return null;
    }
  },

  updateBoard: async (boardId, input) => {
    const previous = get().boards;
    const optimistic = previous.map((board) =>
      board.id === boardId
        ? {
            ...board,
            ...input,
            title: input.title ?? board.title,
            description:
              input.description !== undefined ? input.description : board.description,
            updatedAt: new Date().toISOString(),
          }
        : board,
    );

    set({ boards: optimistic, detailRequest: savingState() });

    try {
      const board = await boardRepository.update(boardId, input);
      set((state) => ({
        boards: state.boards.map((item) => (item.id === board.id ? board : item)),
        detailRequest: successState(),
      }));
      return board;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update board.";
      set({ boards: previous, detailRequest: errorState(message) });
      return null;
    }
  },

  deleteBoard: async (boardId) => {
    const previous = get().boards;
    set({
      boards: previous.filter((board) => board.id !== boardId),
      activeBoardId: get().activeBoardId === boardId ? null : get().activeBoardId,
      columns: get().activeBoardId === boardId ? [] : get().columns,
      listRequest: savingState(),
    });

    try {
      await boardRepository.remove(boardId);
      set({ listRequest: successState() });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete board.";
      set({ boards: previous, listRequest: errorState(message) });
      return false;
    }
  },

  fetchColumns: async (boardId) => {
    set({ columnRequest: loadingState() });

    try {
      const columns = await columnRepository.fetchByBoardId(boardId);
      set({ columns, columnRequest: successState() });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to fetch columns.";
      set({ columnRequest: errorState(message) });
    }
  },

  createColumn: async (input) => {
    const optimisticId = createOptimisticId();
    const optimisticColumn: Column = {
      id: optimisticId,
      boardId: input.boardId,
      title: input.title,
      position: input.position,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const previous = get().columns;
    set({
      columns: [...previous, optimisticColumn].sort((a, b) => a.position - b.position),
      columnRequest: savingState(),
    });

    try {
      const column = await columnRepository.create(input);
      set((state) => ({
        columns: state.columns
          .map((item) => (item.id === optimisticId ? column : item))
          .sort((a, b) => a.position - b.position),
        columnRequest: successState(),
      }));
      return column;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create column.";
      set({ columns: previous, columnRequest: errorState(message) });
      return null;
    }
  },

  updateColumn: async (columnId, input) => {
    const previous = get().columns;
    const optimistic = previous.map((column) =>
      column.id === columnId
        ? {
            ...column,
            ...input,
            title: input.title ?? column.title,
            position: input.position ?? column.position,
            updatedAt: new Date().toISOString(),
          }
        : column,
    );

    set({ columns: optimistic, columnRequest: savingState() });

    try {
      const column = await columnRepository.update(columnId, input);
      set((state) => ({
        columns: state.columns
          .map((item) => (item.id === column.id ? column : item))
          .sort((a, b) => a.position - b.position),
        columnRequest: successState(),
      }));
      return column;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update column.";
      set({ columns: previous, columnRequest: errorState(message) });
      return null;
    }
  },

  deleteColumn: async (columnId) => {
    const previous = get().columns;
    set({
      columns: previous.filter((column) => column.id !== columnId),
      columnRequest: savingState(),
    });

    try {
      await columnRepository.remove(columnId);
      set({ columnRequest: successState() });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete column.";
      set({ columns: previous, columnRequest: errorState(message) });
      return false;
    }
  },

  reorderColumns: async (boardId, orderedColumnIds) => {
    const previous = get().columns;
    const columnMap = new Map(previous.map((column) => [column.id, column]));
    const optimistic = orderedColumnIds
      .map((id, position) => {
        const column = columnMap.get(id);
        return column ? { ...column, position } : null;
      })
      .filter((column): column is Column => column !== null);

    set({ columns: optimistic, columnRequest: savingState() });

    try {
      const columns = await columnRepository.reorder({ boardId, orderedColumnIds });
      set({ columns, columnRequest: successState() });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to reorder columns.";
      set({ columns: previous, columnRequest: errorState(message) });
      return false;
    }
  },
}));
