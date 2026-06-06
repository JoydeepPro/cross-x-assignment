"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { ROUTES } from "@/constants/routes";
import { AuthAlert } from "@/features/auth/components/auth-alert";
import { AuthDivider } from "@/features/auth/components/auth-divider";
import { EmailPasswordSignInForm } from "@/features/auth/components/email-password-sign-in-form";
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";
import { useSignInWithGoogle } from "@/features/auth/hooks/use-sign-in-with-google";
import { cn } from "@/lib/utils/cn";

interface LoginFormProps {
  className?: string;
}

export function LoginForm({ className }: LoginFormProps) {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") ?? ROUTES.boards;
  const authError = searchParams.get("error");

  const { signIn, isLoading, error } = useSignInWithGoogle();

  const displayError = error ?? formatAuthError(authError);

  return (
    <div className={cn("flex w-full flex-col gap-6", className)}>
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Welcome back
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Sign in to manage your Kanban boards
        </p>
      </div>

      {displayError ? (
        <AuthAlert variant="error">{displayError}</AuthAlert>
      ) : null}

      <GoogleSignInButton
        onClick={() => signIn({ redirectTo })}
        isLoading={isLoading}
      />

      <AuthDivider />

      <EmailPasswordSignInForm redirectTo={redirectTo} />

      <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
        Don&apos;t have an account?{" "}
        <Link
          href={ROUTES.signup}
          className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
        >
          Sign up
        </Link>
      </p>

      <p className="text-center text-xs text-zinc-400 dark:text-zinc-500">
        By continuing, you agree to our terms of service and privacy policy.
      </p>
    </div>
  );
}

function formatAuthError(code: string | null): string | null {
  if (!code) {
    return null;
  }

  switch (code) {
    case "auth_callback_failed":
      return "Authentication failed. Please try again.";
    case "access_denied":
      return "Access was denied. Please try again.";
    case "session_missing":
      return "Your session has expired. Please sign in again.";
    default:
      return "Something went wrong. Please try again.";
  }
}
