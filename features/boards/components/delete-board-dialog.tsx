"use client";

import { AtomButton } from "@/components/atoms";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import type { Board } from "@/features/boards/types/board.types";

interface DeleteBoardDialogProps {
  board: Board | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (boardId: string) => Promise<boolean>;
  isDeleting?: boolean;
}

export function DeleteBoardDialog({
  board,
  open,
  onOpenChange,
  onConfirm,
  isDeleting = false,
}: DeleteBoardDialogProps) {
  async function handleConfirm() {
    if (!board) {
      return;
    }

    const success = await onConfirm(board.id);

    if (success) {
      onOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Delete board</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete{" "}
            <span className="font-medium text-foreground">
              {board?.title}
            </span>
            ? This will permanently remove all columns and tasks.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="gap-2 sm:gap-0">
          <AtomButton
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
          >
            Cancel
          </AtomButton>
          <AtomButton
            type="button"
            variant="destructive"
            onClick={() => void handleConfirm()}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting…" : "Delete board"}
          </AtomButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
