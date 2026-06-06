"use client";

import { Plus } from "lucide-react";

import { AtomButton } from "@/components/atoms";
import { SignOutButton } from "@/features/auth";
import { cn } from "@/lib/utils/cn";

interface DashboardHeaderProps {
  userEmail?: string | null;
  onCreateBoard: () => void;
  isCreating?: boolean;
  className?: string;
}

export function DashboardHeader({
  userEmail,
  onCreateBoard,
  isCreating = false,
  className,
}: DashboardHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-4 border-b px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8",
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          My Boards
        </h1>
        {userEmail ? (
          <p className="mt-1 truncate text-sm text-muted-foreground">
            Signed in as {userEmail}
          </p>
        ) : null}
      </div>

      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
        <AtomButton
          type="button"
          onClick={onCreateBoard}
          disabled={isCreating}
          className="w-full sm:w-auto"
        >
          <Plus className="size-4" aria-hidden="true" />
          {isCreating ? "Creating…" : "New board"}
        </AtomButton>
        <SignOutButton className="w-full sm:w-auto" />
      </div>
    </header>
  );
}
