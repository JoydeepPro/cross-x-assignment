"use client";

import { useEffect, useState } from "react";

import { ROUTES } from "@/constants/routes";
import { createClient } from "@/lib/supabase/client";

import type { EmailOtpType } from "@supabase/supabase-js";

type RecoveryCallbackState = "loading" | "ready" | "error";

interface UseRecoveryCallbackResult {
  state: RecoveryCallbackState;
  error: string | null;
}

export function useRecoveryCallback(): UseRecoveryCallbackResult {
  const [state, setState] = useState<RecoveryCallbackState>("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function establishRecoverySession() {
      const supabase = createClient();
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const tokenHash = params.get("token_hash");
      const type = params.get("type");
      const hasAuthParams = Boolean(code || tokenHash);

      if (tokenHash && type) {
        const { error: verifyError } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: type as EmailOtpType,
        });

        if (verifyError) {
          if (!cancelled) {
            setError(
              "This reset link is invalid or has expired. Request a new one.",
            );
            setState("error");
          }
          return;
        }

        window.history.replaceState({}, "", ROUTES.resetPassword);
      } else if (code) {
        const { error: exchangeError } =
          await supabase.auth.exchangeCodeForSession(code);

        if (exchangeError) {
          if (!cancelled) {
            setError(
              "This reset link is invalid or has expired. Request a new one.",
            );
            setState("error");
          }
          return;
        }

        window.history.replaceState({}, "", ROUTES.resetPassword);
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (cancelled) {
        return;
      }

      if (!session) {
        setError(
          hasAuthParams
            ? "Authentication failed. Please try again."
            : "Your reset session has expired. Request a new reset link.",
        );
        setState("error");
        return;
      }

      setState("ready");
    }

    void establishRecoverySession();

    return () => {
      cancelled = true;
    };
  }, []);

  return { state, error };
}
