"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { ROUTES } from "@/constants/routes";
import { updatePassword } from "@/features/auth/services/auth.service";
import { mapAuthErrorMessage } from "@/features/auth/types/auth.types";

import type { ResetPasswordFormValues } from "@/features/auth/schemas/auth.schema";

interface UseUpdatePasswordResult {
  updatePassword: (values: ResetPasswordFormValues) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

export function useUpdatePassword(): UseUpdatePasswordResult {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpdatePassword = useCallback(
    async (values: ResetPasswordFormValues) => {
      setIsLoading(true);
      setError(null);

      try {
        await updatePassword({ password: values.password });
        router.push(ROUTES.boards);
        router.refresh();
      } catch (err) {
        setError(mapAuthErrorMessage(err));
        setIsLoading(false);
      }
    },
    [router],
  );

  return { updatePassword: handleUpdatePassword, isLoading, error };
}
