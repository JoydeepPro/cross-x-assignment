import { BoardsSkeleton } from "@/features/boards/components/boards-skeleton";

export default function BoardsLoading() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <div className="border-b px-4 py-6 sm:px-8">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-2 h-4 w-64 animate-pulse rounded bg-muted/70" />
      </div>
      <section className="flex-1 px-4 py-6 sm:px-8">
        <BoardsSkeleton />
      </section>
    </div>
  );
}
