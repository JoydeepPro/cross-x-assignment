# Kanban Board — Architecture & Coding Standards

> Trello-style Kanban app · Next.js App Router · TypeScript · Tailwind · Shadcn UI · Zustand · Supabase

---

## 1. Folder Structure

```
frontend/
├── docs/
│   └── ARCHITECTURE.md              # This document
│
├── public/
│   └── assets/                      # Static images, icons, fonts
│
├── src/
│   ├── app/                         # Next.js App Router (routing only)
│   │   ├── (auth)/                  # Auth route group (no shared layout chrome)
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── signup/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   ├── (dashboard)/             # Authenticated app shell
│   │   │   ├── boards/
│   │   │   │   ├── page.tsx         # Board list
│   │   │   │   └── [boardId]/
│   │   │   │       └── page.tsx     # Single board (Kanban)
│   │   │   └── layout.tsx
│   │   ├── api/                     # Route handlers (webhooks, edge cases)
│   │   ├── layout.tsx               # Root layout
│   │   ├── page.tsx                 # Landing / redirect
│   │   ├── globals.css
│   │   └── not-found.tsx
│   │
│   ├── features/                    # Feature modules (domain logic)
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   ├── stores/
│   │   │   ├── types/
│   │   │   ├── schemas/             # Zod validation
│   │   │   └── index.ts             # Public barrel export
│   │   ├── boards/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   ├── stores/
│   │   │   ├── types/
│   │   │   ├── schemas/
│   │   │   └── index.ts
│   │   ├── tasks/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   ├── stores/
│   │   │   ├── types/
│   │   │   ├── schemas/
│   │   │   └── index.ts
│   │   ├── columns/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   ├── types/
│   │   │   └── index.ts
│   │   ├── drag-and-drop/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── utils/
│   │   │   └── index.ts
│   │   └── realtime/
│   │       ├── hooks/
│   │       ├── services/
│   │       ├── types/
│   │       └── index.ts
│   │
│   ├── components/                  # Shared, cross-feature UI
│   │   ├── ui/                      # Shadcn primitives (generated)
│   │   ├── atoms/
│   │   ├── molecules/
│   │   ├── organisms/
│   │   └── providers/               # Theme, toast, query providers
│   │
│   ├── hooks/                       # App-wide reusable hooks
│   │   ├── use-media-query.ts
│   │   ├── use-debounce.ts
│   │   └── use-mounted.ts
│   │
│   ├── lib/                         # Infrastructure (no UI, no domain)
│   │   ├── supabase/
│   │   │   ├── client.ts            # Browser client
│   │   │   ├── server.ts            # Server Component / RSC client
│   │   │   ├── middleware.ts        # Session refresh helper
│   │   │   └── types.ts             # Generated DB types
│   │   ├── api/
│   │   │   ├── errors.ts            # Typed API error classes
│   │   │   └── response.ts          # Standard response helpers
│   │   └── utils/
│   │       ├── cn.ts
│   │       ├── date.ts
│   │       └── format.ts
│   │
│   ├── stores/                      # Global Zustand slices (minimal)
│   │   └── ui-store.ts              # Sidebar, modals, theme toggles
│   │
│   ├── types/                       # Shared cross-feature types
│   │   ├── api.ts
│   │   └── common.ts
│   │
│   ├── constants/
│   │   ├── routes.ts
│   │   └── config.ts
│   │
│   └── middleware.ts                # Auth gate + Supabase session
│
├── components.json                  # Shadcn config
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

### Feature module internals (repeat per feature)

```
features/tasks/
├── components/
│   ├── task-card.tsx                # Presentational
│   ├── task-card-skeleton.tsx
│   ├── task-form.tsx
│   ├── task-detail-panel.tsx
│   └── task-list.tsx
├── hooks/
│   ├── use-tasks.ts                 # Data fetching + mutations
│   ├── use-task-mutations.ts
│   └── use-task-due-date.ts
├── services/
│   ├── task.repository.ts           # Supabase CRUD (data layer)
│   └── task.mapper.ts               # DB row ↔ domain model
├── stores/
│   └── task-store.ts                # Optimistic UI + DnD state
├── types/
│   ├── task.types.ts
│   └── task.dto.ts
├── schemas/
│   └── task.schema.ts               # Zod: create/update payloads
└── index.ts                         # Re-exports public API only
```

---

## 2. Folder Responsibilities

| Path | Responsibility | What belongs here | What does NOT belong |
|------|----------------|-------------------|----------------------|
| `src/app/` | **Routing & composition** | `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, route-level data prefetch | Business logic, Supabase calls, Zustand stores, large UI trees |
| `src/features/*/` | **Domain features** | Everything for one bounded context (auth, boards, tasks) | Generic buttons, unrelated domains |
| `features/*/components/` | **Feature UI** | Components used only within that feature | Shared primitives (use `components/`) |
| `features/*/hooks/` | **Feature orchestration** | Compose services + stores into React hooks | Raw Supabase queries (use `services/`) |
| `features/*/services/` | **Business & data logic** | Repositories, mappers, domain rules, optimistic update helpers | JSX, `useState`, Tailwind classes |
| `features/*/stores/` | **Client state** | Zustand slices for that feature (selection, DnD drag state) | Server-fetched canonical data without sync strategy |
| `features/*/schemas/` | **Runtime validation** | Zod schemas for forms and API payloads | TypeScript-only interfaces |
| `features/*/types/` | **Domain types** | Entities, DTOs, discriminated unions | DB-generated types (use `lib/supabase/types.ts`) |
| `src/components/ui/` | **Shadcn primitives** | Auto-generated Radix wrappers (`Button`, `Dialog`, `Input`) | Domain-specific Kanban UI |
| `src/components/atoms/` | **Smallest shared UI** | `Icon`, `Badge`, `Avatar`, `Spinner` | Forms with business rules |
| `src/components/molecules/` | **Composed shared UI** | `SearchInput`, `DatePickerField`, `EmptyState` | Board-specific column headers |
| `src/components/organisms/` | **Layout shells** | `AppHeader`, `MobileNav`, `PageContainer` | Task cards |
| `src/components/providers/` | **Context providers** | `ThemeProvider`, `Toaster`, auth session provider | Feature stores |
| `src/hooks/` | **Generic hooks** | `useDebounce`, `useMediaQuery`, `useClickOutside` | `useTasks`, `useBoard` (feature hooks) |
| `src/lib/supabase/` | **Supabase clients** | Client factories, middleware helpers, generated types | CRUD per entity |
| `src/lib/api/` | **HTTP utilities** | Error types, response wrappers for Route Handlers | Feature repositories |
| `src/lib/utils/` | **Pure utilities** | `cn()`, date formatting, ID helpers | React hooks |
| `src/stores/` | **Global UI state** | Sidebar open, active modal, breakpoint layout mode | Board/task domain data |
| `src/types/` | **Cross-cutting types** | `Result<T, E>`, pagination, shared API shapes | Feature entity types |
| `src/constants/` | **App constants** | Route paths, env-driven config, magic strings | Component styles |
| `src/middleware.ts` | **Edge auth** | Session refresh, protected route redirects | Data fetching |

### Layered data flow (SOLID)

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐     ┌──────────┐
│  app/page   │ ──► │ feature hook │ ──► │ service / repo  │ ──► │ Supabase │
│  (compose)  │     │ (orchestrate)│     │ (business/data) │     │          │
└─────────────┘     └──────────────┘     └─────────────────┘     └──────────┘
       │                    │                      │
       ▼                    ▼                      ▼
  components/         stores/               mappers + schemas
  (presentational)    (client state)        (validation + mapping)
```

- **Single Responsibility**: A `task-card.tsx` renders; `task.repository.ts` persists; `use-tasks.ts` wires them.
- **Open/Closed**: Extend behavior via new services/hooks, not by editing shared atoms.
- **Liskov Substitution**: Repository interfaces allow swapping Supabase mocks in tests.
- **Interface Segregation**: Small hook surfaces (`useTaskMutations` vs monolithic `useTasksEverything`).
- **Dependency Inversion**: Hooks depend on repository functions, not Supabase client internals.

---

## 3. Naming Conventions

### Files & folders

| Kind | Convention | Example |
|------|------------|---------|
| Folders | `kebab-case` | `drag-and-drop/`, `due-date/` |
| React components | `kebab-case.tsx` | `task-card.tsx`, `board-header.tsx` |
| Hooks | `use-*.ts` | `use-boards.ts`, `use-realtime-board.ts` |
| Services / repos | `*.repository.ts`, `*.service.ts`, `*.mapper.ts` | `task.repository.ts` |
| Stores | `*-store.ts` | `board-store.ts`, `ui-store.ts` |
| Types | `*.types.ts`, `*.dto.ts` | `task.types.ts` |
| Schemas | `*.schema.ts` | `task.schema.ts` |
| Utils | `kebab-case.ts` | `sort-by-position.ts` |
| Constants | `kebab-case.ts` | `routes.ts`, `query-keys.ts` |
| Tests | `*.test.ts`, `*.test.tsx` | `task.repository.test.ts` |
| App Router special files | Next.js names | `page.tsx`, `layout.tsx`, `loading.tsx` |

### Code symbols

| Kind | Convention | Example |
|------|------------|---------|
| Components | `PascalCase` | `TaskCard`, `BoardColumn` |
| Hooks | `camelCase` with `use` prefix | `useTasks`, `useDragAndDrop` |
| Functions | `camelCase` | `createTask`, `mapTaskRow` |
| Types / Interfaces | `PascalCase` | `Task`, `Board`, `CreateTaskInput` |
| Enums | `PascalCase` name, `PascalCase` members | `TaskPriority.High` |
| Constants | `SCREAMING_SNAKE_CASE` | `MAX_COLUMNS`, `DEFAULT_PAGE_SIZE` |
| Zustand stores | `useXxxStore` | `useBoardStore`, `useUiStore` |
| Zod schemas | `camelCase` + `Schema` suffix | `createTaskSchema` |
| DB row types | `PascalCase` + `Row` suffix | `TaskRow` (from Supabase codegen) |
| Domain models | Plain entity names | `Task`, `Board`, `Column` |

### Feature public API (`index.ts`)

Each feature exports only what other features or `app/` need:

```ts
// features/tasks/index.ts
export { TaskCard } from './components/task-card';
export { useTasks } from './hooks/use-tasks';
export type { Task, CreateTaskInput } from './types/task.types';
```

Never import from deep paths across features (`@/features/tasks/services/task.repository`). Import from the barrel (`@/features/tasks`).

### Import aliases (`tsconfig.json`)

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"],
      "@/features/*": ["./src/features/*"],
      "@/components/*": ["./src/components/*"],
      "@/lib/*": ["./src/lib/*"]
    }
  }
}
```

---

## 4. Coding Standards

### 4.1 TypeScript

- **`strict: true`** — no exceptions.
- **No `any`** — use `unknown` + narrowing, or generics.
- **No `@ts-ignore`** — fix the type or add a typed adapter.
- Prefer **`type`** for unions/intersections; **`interface`** for extendable object shapes.
- Use **discriminated unions** for state machines (`status: 'idle' | 'loading' | 'error'`).
- Colocate feature types in `features/*/types/`; never duplicate DB shapes — map from `TaskRow` to `Task`.
- Explicit return types on all **exported** functions and hooks.

```ts
// Good
export async function getTasks(boardId: string): Promise<Task[]> { ... }

// Avoid
export async function getTasks(boardId: string) { ... }
```

### 4.2 Components

- **Max ~150 lines** per file. Split into sub-components or extract hooks when approaching the limit.
- **Presentational vs container**:
  - *Presentational*: receives props, no Supabase, no global store.
  - *Container / hook consumer*: lives in `features/*/components/` or page, calls hooks.
- Use **`'use client'`** only when needed (state, effects, event handlers, Zustand, DnD).
- Prefer **Server Components** in `app/` for initial data where possible; hydrate client stores from server props.
- One default export per component file is discouraged; use **named exports**.
- Props interfaces: `ComponentNameProps` defined above the component.

```tsx
interface TaskCardProps {
  task: Task;
  onSelect: (id: string) => void;
}

export function TaskCard({ task, onSelect }: TaskCardProps) { ... }
```

### 4.3 Hooks

- One concern per hook (`useTasks`, `useCreateTask`, `useBoardRealtime`).
- Hooks return **stable, typed objects** — avoid returning ambiguous tuples unless idiomatic (e.g. `useState`).
- Side effects only inside `useEffect` with correct dependency arrays.
- Prefix async state: `{ data, isLoading, error, refetch }`.

### 4.4 Services & repositories

- All Supabase access goes through `features/*/services/*.repository.ts`.
- Repositories return **domain models**, not raw rows.
- Throw **typed errors** (`NotFoundError`, `UnauthorizedError`) from `lib/api/errors.ts`.
- Keep functions **pure** where possible; mappers have no side effects.

```ts
// features/tasks/services/task.mapper.ts
export function mapTaskRow(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    dueDate: row.due_date ? new Date(row.due_date) : null,
    columnId: row.column_id,
    position: row.position,
  };
}
```

### 4.5 Zustand

- **Feature stores** live in `features/*/stores/`.
- **Global UI-only state** in `src/stores/ui-store.ts`.
- Use **slices** or separate stores — avoid one god store.
- Server data: prefer Supabase + realtime sync; use Zustand for optimistic UI and ephemeral UI (drag preview, selected task).
- Selectors: use shallow compare for objects (`useShallow` from `zustand/react/shallow`).

### 4.6 Supabase & realtime

- Browser: `lib/supabase/client.ts` · Server: `lib/supabase/server.ts`.
- Enable RLS on all tables; never bypass from client.
- Realtime subscriptions encapsulated in `features/realtime/hooks/use-*-subscription.ts`.
- Unsubscribe in hook cleanup (`useEffect` return).
- Optimistic updates: update store → call repository → rollback on error.

### 4.7 Drag and drop

- Isolate DnD in `features/drag-and-drop/`.
- Board columns and tasks use a shared `DragDropProvider` organism.
- Position updates debounced; persist via `task.repository.updatePositions()`.
- Keep **drag sensors and collision logic** out of card components.

### 4.8 Forms & validation

- **Zod** schemas in `features/*/schemas/`.
- Use `@hookform/resolvers/zod` with Shadcn `Form` components.
- Validate on client and again in repository before write.

### 4.9 Styling (Tailwind + Shadcn)

- Use `cn()` from `lib/utils/cn.ts` for conditional classes.
- Design tokens via CSS variables in `globals.css` — no hardcoded hex in components.
- Mobile-first breakpoints: default → `sm:` → `md:` → `lg:`.
- Kanban board: horizontal scroll on mobile (`overflow-x-auto`), stacked layout optional at `md` breakpoint.

### 4.10 App Router pages

- Pages are **thin**: fetch initial data (server) or render a feature container component.
- Target **< 50 lines** per `page.tsx`.
- Use `loading.tsx` / `error.tsx` / `not-found.tsx` at route segment level.
- Route params typed with Next.js `PageProps` helpers.

```tsx
// app/(dashboard)/boards/[boardId]/page.tsx
import { BoardView } from '@/features/boards';

interface BoardPageProps {
  params: Promise<{ boardId: string }>;
}

export default async function BoardPage({ params }: BoardPageProps) {
  const { boardId } = await params;
  return <BoardView boardId={boardId} />;
}
```

### 4.11 Error handling

- User-facing: toast via Shadcn `Sonner`.
- Programmatic: `Result<T, AppError>` or thrown typed errors caught in hooks.
- Log to console in dev only; integrate observability later at `lib/` boundary.

### 4.12 Testing strategy (when added)

| Layer | Tool | Location |
|-------|------|----------|
| Utils / mappers | Vitest | co-located `*.test.ts` |
| Repositories | Vitest + Supabase mock | `features/*/services/` |
| Hooks | React Testing Library | `features/*/hooks/` |
| Components | RTL + snapshot (sparingly) | `components/` / `features/` |

### 4.13 Git & PR hygiene

- One feature per PR when possible.
- No cross-feature deep imports — enforce with ESLint `no-restricted-imports`.
- Run `lint` and `tsc --noEmit` before merge.

### 4.14 ESLint rules (recommended additions)

```js
// eslint.config.mjs (conceptual)
{
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/explicit-module-boundary-types': 'warn',
    'no-restricted-imports': ['error', {
      patterns: ['@/features/*/services/*', '@/features/*/stores/*'],
    }],
  },
}
```

### 4.15 Environment variables

| Variable | Scope | Usage |
|----------|-------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Client | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client | Anon key (RLS-protected) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Never import in client code |

Access via `src/constants/config.ts` — never `process.env` scattered in components.

---

## Quick reference: where does new code go?

| I need to… | Put it in… |
|------------|------------|
| Add a new page/route | `src/app/...` |
| Add login form | `features/auth/components/` |
| Query tasks from Supabase | `features/tasks/services/task.repository.ts` |
| Wire tasks to React | `features/tasks/hooks/use-tasks.ts` |
| Share a date picker | `components/molecules/date-picker-field.tsx` |
| Add Shadcn button variant | `components/ui/button.tsx` |
| Track which task is open | `features/tasks/stores/task-store.ts` |
| Subscribe to board changes | `features/realtime/hooks/use-board-subscription.ts` |
| Format due dates | `lib/utils/date.ts` |
| Add route constant | `constants/routes.ts` |

---

## Suggested implementation order

1. `lib/supabase` + `middleware.ts` + auth feature
2. Boards CRUD + board list page
3. Columns + tasks CRUD
4. Zustand + optimistic updates
5. Drag and drop
6. Due dates + filtering
7. Realtime subscriptions
8. Responsive polish + empty/error states
