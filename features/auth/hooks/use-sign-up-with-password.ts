"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { ROUTES } from "@/constants/routes";
import { signUpWithPassword } from "@/features/auth/services/auth.service";
import { mapAuthErrorMessage } from "@/features/auth/types/auth.types";

import type { SignUpFormValues } from "@/features/auth/schemas/auth.schema";

interface UseSignUpWithPasswordOptions {
  redirectTo?: string;
}

interface UseSignUpWithPasswordResult {
  signUp: (values: SignUpFormValues) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  needsEmailConfirmation: boolean;
}

export function useSignUpWithPassword(
  options: UseSignUpWithPasswordOptions = {},
): UseSignUpWithPasswordResult {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);
  const redirectTo = options.redirectTo ?? ROUTES.boards;

  const signUp = useCallback(
    async (values: SignUpFormValues) => {
      setIsLoading(true);
      setError(null);
      setNeedsEmailConfirmation(false);

      try {
        const result = await signUpWithPassword({
          email: values.email,
          password: values.password,
          redirectTo,
        });

        if (result.needsEmailConfirmation) {
          setNeedsEmailConfirmation(true);
          setIsLoading(false);
          return;
        }

        router.push(redirectTo);
        router.refresh();
      } catch (err) {
        setError(mapAuthErrorMessage(err));
        setIsLoading(false);
      }
    },
    [redirectTo, router],
  );

  return { signUp, isLoading, error, needsEmailConfirmation };
}
