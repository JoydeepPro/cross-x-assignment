import { create } from "zustand";

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

export type ModalType = "task" | "board" | "column" | null;
export type TaskModalMode = "create" | "edit";

export interface UiStoreState {
  // Navigation
  isSidebarOpen: boolean;

  // Modals
  activeModal: ModalType;
  isTaskModalOpen: boolean;
  taskModalMode: TaskModalMode;
  createTaskColumnId: string | null;

  // Selection
  selectedTaskId: string | null;
  selectedBoardId: string | null;

  // Drag and drop (ephemeral)
  draggingTaskId: string | null;
  dragSourceColumnId: string | null;

  // Viewport
  isMobileView: boolean;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export interface UiStoreActions {
  // Sidebar
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleSidebar: () => void;

  // Task modal
  openTaskModal: (taskId: string) => void;
  openCreateTaskModal: (columnId: string) => void;
  closeTaskModal: () => void;

  // Board modal
  openBoardModal: (boardId?: string) => void;
  closeBoardModal: () => void;

  // Column modal
  openColumnModal: () => void;
  closeColumnModal: () => void;

  // Selection
  setSelectedTaskId: (taskId: string | null) => void;
  setSelectedBoardId: (boardId: string | null) => void;
  clearSelection: () => void;

  // Drag and drop
  startDraggingTask: (taskId: string, columnId: string) => void;
  stopDraggingTask: () => void;

  // Viewport
  setMobileView: (isMobile: boolean) => void;
}

export type UiStore = UiStoreState & UiStoreActions;

const initialState: UiStoreState = {
  isSidebarOpen: false,
  activeModal: null,
  isTaskModalOpen: false,
  taskModalMode: "edit",
  createTaskColumnId: null,
  selectedTaskId: null,
  selectedBoardId: null,
  draggingTaskId: null,
  dragSourceColumnId: null,
  isMobileView: false,
};

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useUiStore = create<UiStore>()((set) => ({
  ...initialState,

  openSidebar: () => set({ isSidebarOpen: true }),
  closeSidebar: () => set({ isSidebarOpen: false }),
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  openTaskModal: (taskId) =>
    set({
      activeModal: "task",
      isTaskModalOpen: true,
      taskModalMode: "edit",
      createTaskColumnId: null,
      selectedTaskId: taskId,
    }),

  openCreateTaskModal: (columnId) =>
    set({
      activeModal: "task",
      isTaskModalOpen: true,
      taskModalMode: "create",
      createTaskColumnId: columnId,
      selectedTaskId: null,
    }),

  closeTaskModal: () =>
    set({
      activeModal: null,
      isTaskModalOpen: false,
      taskModalMode: "edit",
      createTaskColumnId: null,
      selectedTaskId: null,
    }),

  openBoardModal: (boardId) =>
    set({
      activeModal: "board",
      selectedBoardId: boardId ?? null,
    }),

  closeBoardModal: () =>
    set({
      activeModal: null,
      selectedBoardId: null,
    }),

  openColumnModal: () => set({ activeModal: "column" }),

  closeColumnModal: () => set({ activeModal: null }),

  setSelectedTaskId: (taskId) => set({ selectedTaskId: taskId }),

  setSelectedBoardId: (boardId) => set({ selectedBoardId: boardId }),

  clearSelection: () =>
    set({
      selectedTaskId: null,
      selectedBoardId: null,
    }),

  startDraggingTask: (taskId, columnId) =>
    set({
      draggingTaskId: taskId,
      dragSourceColumnId: columnId,
    }),

  stopDraggingTask: () =>
    set({
      draggingTaskId: null,
      dragSourceColumnId: null,
    }),

  setMobileView: (isMobile) => set({ isMobileView: isMobile }),
}));
