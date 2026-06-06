"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { AtomButton } from "@/components/atoms";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn } from "@/lib/utils/cn";
import {
  mapFormToCreateInput,
  mapFormToUpdateInput,
  taskFormSchema,
  toDateInputValue,
} from "@/features/tasks/schemas/task.schema";

import type { TaskFormValues } from "@/features/tasks/schemas/task.schema";
import type { TaskModalProps } from "@/features/tasks/types/task-modal.types";

const emptyValues: TaskFormValues = {
  title: "",
  description: "",
  dueDate: "",
};

export function TaskModal({
  mode,
  open,
  onOpenChange,
  task,
  createContext,
  onCreate,
  onUpdate,
  onDelete,
  isSubmitting = false,
  className,
}: TaskModalProps) {
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    if (mode === "edit" && task) {
      form.reset({
        title: task.title,
        description: task.description ?? "",
        dueDate: toDateInputValue(task.dueDate),
      });
      return;
    }

    form.reset(emptyValues);
  }, [open, mode, task, form]);

  async function handleSubmit(values: TaskFormValues) {
    let success = false;

    if (mode === "create") {
      if (!createContext || !onCreate) {
        return;
      }

      success = await onCreate(values, createContext);
    } else if (mode === "edit" && task && onUpdate) {
      success = await onUpdate(task.id, values);
    }

    if (success) {
      onOpenChange(false);
      form.reset(emptyValues);
    }
  }

  async function handleDelete() {
    if (mode !== "edit" || !task || !onDelete) {
      return;
    }

    const success = await onDelete(task.id);

    if (success) {
      onOpenChange(false);
      form.reset(emptyValues);
    }
  }

  const isCreate = mode === "create";
  const title = isCreate ? "Create task" : "Edit task";
  const description = isCreate
    ? "Add a new task to this column."
    : "Update task details or delete the task.";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("sm:max-w-lg", className)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={(event) => void form.handleSubmit(handleSubmit)(event)}
            className="space-y-4"
            noValidate
          >
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Task title"
                      disabled={isSubmitting}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <textarea
                      rows={4}
                      placeholder="Add a description…"
                      disabled={isSubmitting}
                      className="flex min-h-24 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Due date</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      disabled={isSubmitting}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2 pt-2 sm:gap-0">
              {!isCreate && onDelete ? (
                <AtomButton
                  type="button"
                  variant="destructive"
                  onClick={() => void handleDelete()}
                  disabled={isSubmitting}
                  className="w-full sm:mr-auto sm:w-auto"
                >
                  {isSubmitting ? "Deleting…" : "Delete"}
                </AtomButton>
              ) : null}

              <AtomButton
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                className="w-full sm:w-auto"
              >
                Cancel
              </AtomButton>

              <AtomButton
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto"
              >
                {isSubmitting
                  ? isCreate
                    ? "Creating…"
                    : "Saving…"
                  : isCreate
                    ? "Create task"
                    : "Save changes"}
              </AtomButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
