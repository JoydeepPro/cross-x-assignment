"use client";

import { useState } from "react";

import { AtomButton, AtomInput } from "@/components/atoms";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import type { CreateBoardInput } from "@/features/boards/types/board.types";

interface CreateBoardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: CreateBoardInput) => Promise<boolean>;
  isSubmitting?: boolean;
}

export function CreateBoardDialog({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting = false,
}: CreateBoardDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError("Board title is required.");
      return;
    }

    setError(null);
    const success = await onSubmit({
      title: trimmedTitle,
      description: description.trim() || null,
    });

    if (success) {
      setTitle("");
      setDescription("");
      onOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create board</DialogTitle>
          <DialogDescription>
            Add a new board to organize your tasks.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
          <AtomInput
            label="Title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Product Roadmap"
            required
            disabled={isSubmitting}
            error={error ?? undefined}
          />

          <AtomInput
            label="Description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Optional description"
            disabled={isSubmitting}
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
              {isSubmitting ? "Creating…" : "Create board"}
            </AtomButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
