"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { AtomButton, AtomInput } from "@/components/atoms";
import { cn } from "@/lib/utils/cn";

interface BoardAddTaskFormProps {
  columnTitle: string;
  onAddTask: (title: string) => Promise<boolean>;
  disabled?: boolean;
  className?: string;
}

export function BoardAddTaskForm({
  columnTitle,
  onAddTask,
  disabled = false,
  className,
}: BoardAddTaskFormProps) {
  const [title, setTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    const trimmed = title.trim();

    if (!trimmed || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    const success = await onAddTask(trimmed);
    setIsSubmitting(false);

    if (success) {
      setTitle("");
    }
  }

  return (
    <div className={cn("border-t border-border/50 p-3", className)}>
      <AtomInput
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Add a task…"
        aria-label={`Add task to ${columnTitle}`}
        disabled={disabled || isSubmitting}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            void handleSubmit();
          }
        }}
      />
      <AtomButton
        type="button"
        variant="ghost"
        size="sm"
        className="mt-2 w-full justify-start"
        onClick={() => void handleSubmit()}
        disabled={disabled || isSubmitting || !title.trim()}
      >
        <Plus className="size-4" aria-hidden="true" />
        {isSubmitting ? "Adding…" : "Add task"}
      </AtomButton>
    </div>
  );
}
