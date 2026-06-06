"use client";

import { useSignOut } from "@/features/auth/hooks/use-sign-out";
import { cn } from "@/lib/utils/cn";

interface SignOutButtonProps {
  className?: string;
}

export function SignOutButton({ className }: SignOutButtonProps) {
  const { signOutUser, isLoading } = useSignOut();

  return (
    <button
      type="button"
      onClick={() => void signOutUser()}
      disabled={isLoading}
      className={cn(
        "rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium",
        "text-zinc-700 transition-colors hover:bg-zinc-50",
        "disabled:cursor-not-allowed disabled:opacity-60",
        "dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800",
        className,
      )}
    >
      {isLoading ? "Signing out…" : "Sign out"}
    </button>
  );
}
