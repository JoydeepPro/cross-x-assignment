import { AtomAvatar } from "@/components/atoms/avatar";
import { cn } from "@/lib/utils/cn";
import { getInitials } from "@/lib/utils/date";

import type { Assignee, Size } from "@/components/types/design-system.types";

export interface UserAvatarProps {
  user: Assignee;
  size?: Size;
  showName?: boolean;
  className?: string;
}

export function UserAvatar({
  user,
  size = "md",
  showName = false,
  className,
}: UserAvatarProps) {
  const initials = getInitials(user.name);

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2",
        className,
      )}
      title={user.name}
    >
      <AtomAvatar
        src={user.avatarUrl}
        alt={user.name}
        fallback={initials}
        size={size}
      />
      {showName ? (
        <span className="truncate text-sm text-foreground">{user.name}</span>
      ) : (
        <span className="sr-only">{user.name}</span>
      )}
    </div>
  );
}
