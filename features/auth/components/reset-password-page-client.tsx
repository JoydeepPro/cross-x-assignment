"use client";

import Link from "next/link";

import { FormSkeleton } from "@/components/feedback";
import { ROUTES } from "@/constants/routes";
import { AuthAlert } from "@/features/auth/components/auth-alert";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { useRecoveryCallback } from "@/features/auth/hooks/use-recovery-callback";

export function ResetPasswordPageClient() {
  const { state, error } = useRecoveryCallback();

  if (state === "loading") {
    return <FormSkeleton label="Verifying reset link" />;
  }

  if (state === "error") {
    return (
      <div className="flex flex-col gap-6">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Reset link problem
          </h1>
        </div>

        <AuthAlert variant="error">{error}</AuthAlert>

        <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
          <Link
            href={ROUTES.forgotPassword}
            className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
          >
            Request a new reset link
          </Link>
        </p>
      </div>
    );
  }

  return <ResetPasswordForm />;
}
