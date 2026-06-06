"use client";

import { useCallback, useState } from "react";

import { signInWithGoogle } from "@/features/auth/services/auth.service";

import type { SignInWithGoogleOptions } from "@/features/auth/types/auth.types";

interface UseSignInWithGoogleResult {
  signIn: (options?: SignInWithGoogleOptions) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

export function useSignInWithGoogle(): UseSignInWithGoogleResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signIn = useCallback(async (options?: SignInWithGoogleOptions) => {
    setIsLoading(true);
    setError(null);

    try {
      await signInWithGoogle(options);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to sign in with Google.";
      setError(message);
      setIsLoading(false);
    }
  }, []);

  return { signIn, isLoading, error };
}
