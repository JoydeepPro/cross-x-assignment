import { ErrorFallback } from "@/components/molecules/error-fallback";
import { formatBoardError } from "@/features/boards/utils/board-error";

interface BoardsErrorStateProps {
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function BoardsErrorState({
  message,
  onRetry,
  className,
}: BoardsErrorStateProps) {
  return (
    <ErrorFallback
      message={formatBoardError(message)}
      onRetry={onRetry}
      className={className}
    />
  );
}
