"use client";

import { useCallback, useState } from "react";

import { requestPasswordReset } from "@/features/auth/services/auth.service";
import {
  mapAuthErrorMessage,
  mapPasswordResetSuccessMessage,
} from "@/features/auth/types/auth.types";

import type { ForgotPasswordFormValues } from "@/features/auth/schemas/auth.schema";

interface UseRequestPasswordResetResult {
  requestReset: (values: ForgotPasswordFormValues) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  successMessage: string | null;
}

export function useRequestPasswordReset(): UseRequestPasswordResetResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const requestReset = useCallback(async (values: ForgotPasswordFormValues) => {
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      await requestPasswordReset({ email: values.email });
      setSuccessMessage(mapPasswordResetSuccessMessage());
      setIsLoading(false);
    } catch (err) {
      setError(mapAuthErrorMessage(err));
      setIsLoading(false);
    }
  }, []);

  return { requestReset, isLoading, error, successMessage };
}
