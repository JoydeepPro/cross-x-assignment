"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { ROUTES } from "@/constants/routes";
import { AuthDivider } from "@/features/auth/components/auth-divider";
import { EmailPasswordSignUpForm } from "@/features/auth/components/email-password-sign-up-form";
import { GoogleSignInButton } from "@/features/auth/components/google-sign-in-button";
import { useSignInWithGoogle } from "@/features/auth/hooks/use-sign-in-with-google";
import { cn } from "@/lib/utils/cn";

interface SignupFormProps {
  className?: string;
}

export function SignupForm({ className }: SignupFormProps) {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") ?? ROUTES.boards;

  const { signIn, isLoading, error } = useSignInWithGoogle();

  return (
    <div className={cn("flex w-full flex-col gap-6", className)}>
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Create an account
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Get started with your Kanban boards
        </p>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
        >
          {error}
        </p>
      ) : null}

      <GoogleSignInButton
        onClick={() => signIn({ redirectTo })}
        isLoading={isLoading}
      />

      <AuthDivider />

      <EmailPasswordSignUpForm redirectTo={redirectTo} />

      <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
        Already have an account?{" "}
        <Link
          href={ROUTES.login}
          className="font-medium text-zinc-900 hover:underline dark:text-zinc-100"
        >
          Sign in
        </Link>
      </p>

      <p className="text-center text-xs text-zinc-400 dark:text-zinc-500">
        By continuing, you agree to our terms of service and privacy policy.
      </p>
    </div>
  );
}
