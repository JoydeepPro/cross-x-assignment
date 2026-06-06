import { useShallow } from "zustand/react/shallow";

import { useUiStore } from "@/stores/ui-store";

import type { UiStore } from "@/stores/ui-store";

export const selectIsSidebarOpen = (state: UiStore) => state.isSidebarOpen;

export const selectActiveModal = (state: UiStore) => state.activeModal;

export const selectIsTaskModalOpen = (state: UiStore) => state.isTaskModalOpen;

export const selectSelectedTaskId = (state: UiStore) => state.selectedTaskId;

export const selectSelectedBoardId = (state: UiStore) => state.selectedBoardId;

export const selectDraggingTaskId = (state: UiStore) => state.draggingTaskId;

export const selectDragSourceColumnId = (state: UiStore) => state.dragSourceColumnId;

export const selectIsDragging = (state: UiStore) => state.draggingTaskId !== null;

export const selectIsMobileView = (state: UiStore) => state.isMobileView;

export const selectTaskModalState = (state: UiStore) => ({
  isOpen: state.isTaskModalOpen,
  mode: state.taskModalMode,
  taskId: state.selectedTaskId,
  createColumnId: state.createTaskColumnId,
});

export const selectDragState = (state: UiStore) => ({
  draggingTaskId: state.draggingTaskId,
  dragSourceColumnId: state.dragSourceColumnId,
});

export const selectUiActions = (state: UiStore) => ({
  openSidebar: state.openSidebar,
  closeSidebar: state.closeSidebar,
  toggleSidebar: state.toggleSidebar,
  openTaskModal: state.openTaskModal,
  openCreateTaskModal: state.openCreateTaskModal,
  closeTaskModal: state.closeTaskModal,
  openBoardModal: state.openBoardModal,
  closeBoardModal: state.closeBoardModal,
  openColumnModal: state.openColumnModal,
  closeColumnModal: state.closeColumnModal,
  setSelectedTaskId: state.setSelectedTaskId,
  setSelectedBoardId: state.setSelectedBoardId,
  clearSelection: state.clearSelection,
  startDraggingTask: state.startDraggingTask,
  stopDraggingTask: state.stopDraggingTask,
  setMobileView: state.setMobileView,
});

export function useTaskModalState() {
  return useUiStore(useShallow(selectTaskModalState));
}

export function useDragState() {
  return useUiStore(useShallow(selectDragState));
}

export function useUiActions() {
  return useUiStore(useShallow(selectUiActions));
}
