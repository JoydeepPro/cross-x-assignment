"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { ROUTES } from "@/constants/routes";
import { signInWithPassword } from "@/features/auth/services/auth.service";
import { mapAuthErrorMessage } from "@/features/auth/types/auth.types";

import type { SignInFormValues } from "@/features/auth/schemas/auth.schema";

interface UseSignInWithPasswordOptions {
  redirectTo?: string;
}

interface UseSignInWithPasswordResult {
  signIn: (values: SignInFormValues) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

export function useSignInWithPassword(
  options: UseSignInWithPasswordOptions = {},
): UseSignInWithPasswordResult {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const redirectTo = options.redirectTo ?? ROUTES.boards;

  const signIn = useCallback(
    async (values: SignInFormValues) => {
      setIsLoading(true);
      setError(null);

      try {
        await signInWithPassword({
          email: values.email,
          password: values.password,
        });
        router.push(redirectTo);
        router.refresh();
      } catch (err) {
        setError(mapAuthErrorMessage(err));
        setIsLoading(false);
      }
    },
    [redirectTo, router],
  );

  return { signIn, isLoading, error };
}
