// UI store (global ephemeral state)
export { useUiStore, type UiStore, type UiStoreState, type UiStoreActions } from "./ui-store";
export {
  useTaskModalState,
  useDragState,
  useUiActions,
  selectIsSidebarOpen,
  selectActiveModal,
  selectIsTaskModalOpen,
  selectSelectedTaskId,
  selectDraggingTaskId,
  selectIsDragging,
  selectUiActions,
} from "./ui-store.selectors";

// Shared store types
export {
  type AsyncStatus,
  type RequestState,
  initialRequestState,
  loadingState,
  savingState,
  successState,
  errorState,
} from "./types/store.types";
