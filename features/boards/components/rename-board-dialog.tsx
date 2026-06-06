"use client";

import { useEffect, useState } from "react";

import { AtomButton, AtomInput } from "@/components/atoms";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import type { Board } from "@/features/boards/types/board.types";

interface RenameBoardDialogProps {
  board: Board | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (boardId: string, title: string) => Promise<boolean>;
  isSubmitting?: boolean;
}

export function RenameBoardDialog({
  board,
  open,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
}: RenameBoardDialogProps) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (board) {
      setTitle(board.title);
      setError(null);
    }
  }, [board]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!board) {
      return;
    }

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError("Board title is required.");
      return;
    }

    setError(null);
    const success = await onSubmit(board.id, trimmedTitle);

    if (success) {
      onOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rename board</DialogTitle>
          <DialogDescription>
            Update the name of your board.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
          <AtomInput
            label="Title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            disabled={isSubmitting}
            error={error ?? undefined}
          />

          <DialogFooter className="gap-2 sm:gap-0">
            <AtomButton
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </AtomButton>
            <AtomButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : "Save"}
            </AtomButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
