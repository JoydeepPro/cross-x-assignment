"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";

import { ROUTES } from "@/constants/routes";
import { signOut } from "@/features/auth/services/auth.service";

interface UseSignOutResult {
  signOutUser: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

export function useSignOut(): UseSignOutResult {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signOutUser = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      await signOut();
      router.push(ROUTES.login);
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to sign out.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  return { signOutUser, isLoading, error };
}
