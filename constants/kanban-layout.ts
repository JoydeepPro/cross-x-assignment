/** Responsive width for kanban columns — peek next column on mobile. */
export const KANBAN_COLUMN_WIDTH =
  "w-[min(85vw,18rem)] shrink-0 snap-center sm:w-72 md:w-80";

/** Horizontal scroll region for the kanban board. */
export const KANBAN_SCROLL_AREA =
  "flex min-h-0 flex-1 gap-4 overflow-x-auto overscroll-x-contain scroll-smooth snap-x snap-mandatory px-4 pb-6 pt-4 sm:px-8";

/** Vertical scroll region inside a kanban column. */
export const KANBAN_COLUMN_TASKS =
  "flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-y-contain px-3 pb-3";
