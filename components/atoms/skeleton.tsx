import { cn } from "@/lib/utils/cn";

export interface SkeletonProps extends React.ComponentProps<"div"> {
  /** Rounded variant for pills, avatars, etc. */
  rounded?: "md" | "full" | "lg" | "xl";
}

const roundedClasses = {
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
} as const;

export function Skeleton({
  className,
  rounded = "md",
  ...props
}: SkeletonProps) {
  return (
    <div
      className={cn("animate-pulse bg-muted", roundedClasses[rounded], className)}
      aria-hidden="true"
      {...props}
    />
  );
}

export interface SkeletonGroupProps {
  label: string;
  children: React.ReactNode;
  className?: string;
}

/** Accessible loading region for skeleton layouts. */
export function SkeletonGroup({
  label,
  children,
  className,
}: SkeletonGroupProps) {
  return (
    <div
      className={className}
      aria-busy="true"
      aria-live="polite"
      aria-label={label}
      role="status"
    >
      {children}
    </div>
  );
}
