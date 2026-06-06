import type { Session, User } from "@supabase/supabase-js";

export interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface AuthContextValue extends AuthState {
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

export interface SignInWithGoogleOptions {
  redirectTo?: string;
}

export interface SignInWithPasswordOptions {
  email: string;
  password: string;
}

export interface SignUpWithPasswordOptions {
  email: string;
  password: string;
  redirectTo?: string;
}

export interface RequestPasswordResetOptions {
  email: string;
}

export interface UpdatePasswordOptions {
  password: string;
}

export type AuthErrorCode =
  | "oauth_failed"
  | "sign_out_failed"
  | "session_missing"
  | "invalid_credentials"
  | "sign_up_failed"
  | "email_not_confirmed"
  | "password_reset_failed"
  | "password_update_failed";

export class AuthError extends Error {
  readonly code: AuthErrorCode;
  readonly supabaseCode?: string;

  constructor(code: AuthErrorCode, message: string, supabaseCode?: string) {
    super(message);
    this.name = "AuthError";
    this.code = code;
    this.supabaseCode = supabaseCode;
  }
}

const EMAIL_NOT_CONFIRMED_PATTERNS = [
  "email not confirmed",
  "email_not_confirmed",
];

const INVALID_CREDENTIALS_PATTERNS = [
  "invalid login credentials",
  "invalid email or password",
  "invalid credentials",
];

function mapSignUpErrorMessage(error: AuthError): string {
  switch (error.supabaseCode) {
    case "over_email_send_rate_limit":
      return "Supabase email limit reached (about 2 emails/hour on the free built-in mailer). Add SUPABASE_SERVICE_ROLE_KEY to .env.local for dev sign-up, disable Confirm email in Supabase Dashboard, or configure custom SMTP.";
    case "email_exists":
    case "user_already_exists":
      return "An account with this email already exists. Try signing in instead.";
    case "email_provider_disabled":
    case "signup_disabled":
      return "Email sign-up is not enabled for this app.";
    case "email_address_invalid":
    case "email_address_not_authorized":
      return "That email address is not allowed. Try a different email.";
    case "weak_password":
      return "Password is too weak. Use at least 8 characters with mixed characters.";
    case "validation_failed":
      if (error.message.toLowerCase().includes("redirect")) {
        return "Sign-up is misconfigured. Add your app URL to Supabase redirect URLs.";
      }
      return error.message;
    default:
      break;
  }

  return "Unable to create an account. If you already have one, try signing in.";
}

export function mapAuthErrorMessage(error: unknown): string {
  if (error instanceof AuthError) {
    switch (error.code) {
      case "invalid_credentials":
        return "Invalid email or password.";
      case "email_not_confirmed":
        return "Please confirm your email before signing in.";
      case "sign_up_failed":
        return mapSignUpErrorMessage(error);
      case "password_reset_failed":
        return "Unable to send a reset link. Please try again later.";
      case "password_update_failed":
        return "Unable to update your password. Please try again.";
      case "oauth_failed":
        return "Failed to sign in with Google. Please try again.";
      case "sign_out_failed":
        return "Failed to sign out. Please try again.";
      case "session_missing":
        return "Your session has expired. Please sign in again.";
      default:
        return "Something went wrong. Please try again.";
    }
  }

  if (error instanceof Error) {
    const normalized = error.message.toLowerCase();

    if (EMAIL_NOT_CONFIRMED_PATTERNS.some((pattern) => normalized.includes(pattern))) {
      return "Please confirm your email before signing in.";
    }

    if (INVALID_CREDENTIALS_PATTERNS.some((pattern) => normalized.includes(pattern))) {
      return "Invalid email or password.";
    }
  }

  return "Something went wrong. Please try again.";
}

export function mapPasswordResetSuccessMessage(): string {
  return "If an account exists for that email, we sent a password reset link.";
}

export function classifyAuthError(error: { message: string }): AuthErrorCode {
  const normalized = error.message.toLowerCase();

  if (EMAIL_NOT_CONFIRMED_PATTERNS.some((pattern) => normalized.includes(pattern))) {
    return "email_not_confirmed";
  }

  if (INVALID_CREDENTIALS_PATTERNS.some((pattern) => normalized.includes(pattern))) {
    return "invalid_credentials";
  }

  return "invalid_credentials";
}
