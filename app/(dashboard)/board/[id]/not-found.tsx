import Link from "next/link";

import { AtomButton } from "@/components/atoms";
import { ROUTES } from "@/constants/routes";

export default function BoardNotFound() {
  return (
    <main className="flex min-h-[50vh] flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <h1 className="text-2xl font-semibold">Board not found</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        This board may have been deleted or you do not have access to it.
      </p>
      <AtomButton asChild>
        <Link href={ROUTES.boards}>Back to boards</Link>
      </AtomButton>
    </main>
  );
}
