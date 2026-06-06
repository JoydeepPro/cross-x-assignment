import type { DueDateStatus } from "@/components/types/design-system.types";

export function parseDueDate(value: Date | string | null | undefined): Date | null {
  if (!value) {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function getDueDateStatus(
  dueDate: Date | string | null | undefined,
  referenceDate: Date = new Date(),
): DueDateStatus {
  const parsed = parseDueDate(dueDate);

  if (!parsed) {
    return "none";
  }

  const startOfToday = new Date(referenceDate);
  startOfToday.setHours(0, 0, 0, 0);

  const endOfSoon = new Date(startOfToday);
  endOfSoon.setDate(endOfSoon.getDate() + 2);

  if (parsed < startOfToday) {
    return "overdue";
  }

  if (parsed <= endOfSoon) {
    return "due-soon";
  }

  return "normal";
}

export function formatDueDate(value: Date | string | null | undefined): string {
  const parsed = parseDueDate(value);

  if (!parsed) {
    return "";
  }

  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
