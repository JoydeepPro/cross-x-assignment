"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { AtomButton } from "@/components/atoms";
import { boardDetailPath, ROUTES } from "@/constants/routes";
import { boardMemberRepository } from "@/features/boards/services/board-member.repository";
import { notifyError, notifySuccess } from "@/lib/notify";

interface AcceptInviteViewProps {
  token: string;
}

export function AcceptInviteView({ token }: AcceptInviteViewProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isAccepting, setIsAccepting] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function accept() {
      try {
        const result = await boardMemberRepository.acceptInvitation(token);

        if (cancelled) {
          return;
        }

        notifySuccess("You joined the board");
        router.replace(boardDetailPath(result.boardId));
      } catch (acceptError) {
        if (cancelled) {
          return;
        }

        const message =
          acceptError instanceof Error
            ? acceptError.message
            : "Could not accept invitation.";

        setError(message);
        notifyError("Invitation failed", { description: message });
        setIsAccepting(false);
      }
    }

    void accept();

    return () => {
      cancelled = true;
    };
  }, [token, router]);

  if (isAccepting && !error) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4 text-center">
        <p className="text-lg font-medium">Accepting invitation…</p>
        <p className="text-sm text-muted-foreground">
          You will be redirected to the board shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="space-y-2">
        <h1 className="text-xl font-semibold">Could not join board</h1>
        <p className="max-w-md text-sm text-muted-foreground">{error}</p>
      </div>
      <AtomButton asChild variant="outline">
        <Link href={ROUTES.boards}>Go to your boards</Link>
      </AtomButton>
    </div>
  );
}
