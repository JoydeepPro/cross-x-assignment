import { useShallow } from "zustand/react/shallow";

import { useBoardStore } from "@/features/boards/stores/board-store";

import type { BoardStore } from "@/features/boards/stores/board-store";

export const selectBoards = (state: BoardStore) => state.boards;

export const selectActiveBoardId = (state: BoardStore) => state.activeBoardId;

export const selectColumns = (state: BoardStore) => state.columns;

export const selectListRequest = (state: BoardStore) => state.listRequest;

export const selectDetailRequest = (state: BoardStore) => state.detailRequest;

export const selectColumnRequest = (state: BoardStore) => state.columnRequest;

export const selectActiveBoard = (state: BoardStore) => {
  if (!state.activeBoardId) {
    return null;
  }

  return state.boards.find((board) => board.id === state.activeBoardId) ?? null;
};

export const selectIsBoardsLoading = (state: BoardStore) =>
  state.listRequest.status === "loading";

export const selectIsBoardSaving = (state: BoardStore) =>
  state.detailRequest.status === "saving" || state.listRequest.status === "saving";

export const selectIsColumnsLoading = (state: BoardStore) =>
  state.columnRequest.status === "loading";

export const selectBoardActions = (state: BoardStore) => ({
  hydrateBoards: state.hydrateBoards,
  fetchBoards: state.fetchBoards,
  fetchBoard: state.fetchBoard,
  createBoard: state.createBoard,
  updateBoard: state.updateBoard,
  deleteBoard: state.deleteBoard,
  fetchColumns: state.fetchColumns,
  createColumn: state.createColumn,
  updateColumn: state.updateColumn,
  deleteColumn: state.deleteColumn,
  reorderColumns: state.reorderColumns,
  setActiveBoardId: state.setActiveBoardId,
  resetColumns: state.resetColumns,
});

export function useBoards() {
  return useBoardStore(useShallow(selectBoards));
}

export function useActiveBoard() {
  return useBoardStore(selectActiveBoard);
}

export function useBoardColumns() {
  return useBoardStore(useShallow(selectColumns));
}

export function useBoardActions() {
  return useBoardStore(useShallow(selectBoardActions));
}
