import { z } from "zod";

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(200, "Title must be 200 characters or less"),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be 2000 characters or less"),
  dueDate: z
    .string()
    .refine(
      (value) => !value || !Number.isNaN(Date.parse(value)),
      "Due date must be a valid date",
    ),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

export function toDueDateIso(dateValue: string): string | null {
  if (!dateValue) {
    return null;
  }

  return new Date(`${dateValue}T00:00:00`).toISOString();
}

export function toDateInputValue(isoDate: string | null | undefined): string {
  if (!isoDate) {
    return "";
  }

  const parsed = new Date(isoDate);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return parsed.toISOString().split("T")[0] ?? "";
}

export function mapFormToCreateInput(
  values: TaskFormValues,
  context: { boardId: string; columnId: string; position: number },
) {
  return {
    boardId: context.boardId,
    columnId: context.columnId,
    title: values.title.trim(),
    description: values.description.trim() || null,
    position: context.position,
    dueDate: toDueDateIso(values.dueDate),
  };
}

export function mapFormToUpdateInput(values: TaskFormValues) {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    dueDate: toDueDateIso(values.dueDate),
  };
}
