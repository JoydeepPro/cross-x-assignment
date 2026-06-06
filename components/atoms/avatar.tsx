import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { cn } from "@/lib/utils/cn";

import type { Size } from "@/components/types/design-system.types";

export interface AtomAvatarProps {
  src?: string | null;
  alt: string;
  fallback: string;
  size?: Size;
  className?: string;
}

const sizeClasses: Record<Size, string> = {
  sm: "size-6 text-[10px]",
  md: "size-8 text-xs",
  lg: "size-10 text-sm",
};

export function AtomAvatar({
  src,
  alt,
  fallback,
  size = "md",
  className,
}: AtomAvatarProps) {
  return (
    <Avatar className={cn(sizeClasses[size], className)}>
      {src ? <AvatarImage src={src} alt={alt} /> : null}
      <AvatarFallback aria-hidden="true">{fallback}</AvatarFallback>
    </Avatar>
  );
}
