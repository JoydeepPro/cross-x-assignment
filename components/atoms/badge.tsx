import { Badge, type BadgeProps } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";

import type { Size } from "@/components/types/design-system.types";

export interface AtomBadgeProps extends BadgeProps {
  size?: Size;
}

const sizeClasses: Record<Size, string> = {
  sm: "px-2 py-0 text-[10px]",
  md: "px-2.5 py-0.5 text-xs",
  lg: "px-3 py-1 text-sm",
};

export function AtomBadge({
  size = "md",
  className,
  ...props
}: AtomBadgeProps) {
  return (
    <Badge
      className={cn(sizeClasses[size], className)}
      {...props}
    />
  );
}
