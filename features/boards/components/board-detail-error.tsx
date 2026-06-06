import { ErrorFallback } from "@/components/molecules/error-fallback";

interface BoardDetailErrorProps {
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function BoardDetailError({
  message,
  onRetry,
  className,
}: BoardDetailErrorProps) {
  return (
    <ErrorFallback
      title="Failed to load board"
      message={message}
      onRetry={onRetry}
      className={className}
      variant="page"
    />
  );
}
