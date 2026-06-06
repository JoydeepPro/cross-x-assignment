// Atoms — design system primitives
export {
  AtomButton,
  AtomInput,
  AtomBadge,
  AtomAvatar,
  Spinner,
  Skeleton,
  SkeletonGroup,
  type AtomButtonProps,
  type AtomInputProps,
  type AtomBadgeProps,
  type AtomAvatarProps,
  type SpinnerProps,
  type SkeletonProps,
  type SkeletonGroupProps,
} from "./atoms";

// Molecules — composed UI blocks
export {
  EmptyState,
  ErrorFallback,
  TaskCard,
  UserAvatar,
  DateBadge,
  type EmptyStateProps,
  type ErrorFallbackProps,
  type TaskCardProps,
  type UserAvatarProps,
  type DateBadgeProps,
} from "./molecules";

// Feedback — skeletons, error boundaries
export {
  ErrorBoundary,
  CardGridSkeleton,
  KanbanBoardSkeleton,
  FormSkeleton,
  type ErrorBoundaryProps,
  type CardGridSkeletonProps,
  type KanbanBoardSkeletonProps,
  type FormSkeletonProps,
} from "./feedback";

// Organisms — complex UI sections
export {
  KanbanColumn,
  BoardHeader,
  TaskModal,
  type KanbanColumnProps,
  type BoardHeaderProps,
  type TaskModalProps,
} from "./organisms";

// Shared display types
export type {
  Size,
  DueDateStatus,
  Assignee,
  TaskPreview,
  ColumnPreview,
  BoardPreview,
} from "./types/design-system.types";
