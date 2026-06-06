export function createOptimisticId(): string {
  return `optimistic-${crypto.randomUUID()}`;
}

export function isOptimisticId(id: string): boolean {
  return id.startsWith("optimistic-");
}

export function reorderIds(
  ids: string[],
  itemId: string,
  toIndex: number,
): string[] {
  const next = ids.filter((id) => id !== itemId);
  const clampedIndex = Math.max(0, Math.min(toIndex, next.length));
  next.splice(clampedIndex, 0, itemId);
  return next;
}
