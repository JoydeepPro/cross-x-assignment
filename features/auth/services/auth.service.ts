import { isAuthError } from "@supabase/supabase-js";

import { ROUTES } from "@/constants/routes";
import { createClient } from "@/lib/supabase/client";
import { getSiteUrl } from "@/lib/utils/site-url";

import {
  AuthError,
  classifyAuthError,
} from "@/features/auth/types/auth.types";

import type { AuthErrorCode } from "@/features/auth/types/auth.types";

import type { Session, User } from "@supabase/supabase-js";
import type {
  RequestPasswordResetOptions,
  SignInWithGoogleOptions,
  SignInWithPasswordOptions,
  SignUpWithPasswordOptions,
  UpdatePasswordOptions,
} from "@/features/auth/types/auth.types";

function buildAuthCallbackUrl(nextPath: string): string {
  const siteUrl = getSiteUrl();
  return `${siteUrl}${ROUTES.authCallback}?next=${encodeURIComponent(nextPath)}`;
}

function toAuthError(
  code: AuthErrorCode,
  error: { message: string },
): AuthError {
  const supabaseCode = isAuthError(error) ? error.code : undefined;
  return new AuthError(code, error.message, supabaseCode);
}

export async function getSession(): Promise<Session | null> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new AuthError("session_missing", error.message);
  }

  return data.session;
}

export async function getUser(): Promise<User | null> {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    throw new AuthError("session_missing", error.message);
  }

  return data.user;
}

export async function signInWithGoogle(
  options: SignInWithGoogleOptions = {},
): Promise<void> {
  const supabase = createClient();
  const nextPath = options.redirectTo ?? ROUTES.boards;
  const callbackUrl = buildAuthCallbackUrl(nextPath);

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: callbackUrl,
      queryParams: {
        access_type: "offline",
        prompt: "consent",
      },
    },
  });

  if (error) {
    throw new AuthError("oauth_failed", error.message);
  }
}

export async function signInWithPassword(
  options: SignInWithPasswordOptions,
): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: options.email.trim(),
    password: options.password,
  });

  if (error) {
    throw new AuthError(classifyAuthError(error), error.message);
  }
}

export async function signUpWithPassword(
  options: SignUpWithPasswordOptions,
): Promise<{ needsEmailConfirmation: boolean }> {
  const response = await fetch("/api/auth/signup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: options.email.trim(),
      password: options.password,
      redirectTo: options.redirectTo ?? ROUTES.boards,
    }),
  });

  const payload = (await response.json()) as {
    needsEmailConfirmation?: boolean;
    message?: string;
    errorCode?: string;
  };

  if (!response.ok) {
    throw new AuthError(
      "sign_up_failed",
      payload.message ?? "Sign up failed.",
      payload.errorCode,
    );
  }

  return {
    needsEmailConfirmation: payload.needsEmailConfirmation ?? false,
  };
}

export async function requestPasswordReset(
  options: RequestPasswordResetOptions,
): Promise<void> {
  const supabase = createClient();
  const redirectTo = `${getSiteUrl()}${ROUTES.resetPassword}`;

  const { error } = await supabase.auth.resetPasswordForEmail(
    options.email.trim(),
    { redirectTo },
  );

  if (error) {
    throw new AuthError("password_reset_failed", error.message);
  }
}

export async function updatePassword(
  options: UpdatePasswordOptions,
): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase.auth.updateUser({
    password: options.password,
  });

  if (error) {
    throw new AuthError("password_update_failed", error.message);
  }
}

export async function signOut(): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new AuthError("sign_out_failed", error.message);
  }
}
