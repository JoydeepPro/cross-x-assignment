import { isAuthError } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";

import { ROUTES } from "@/constants/routes";
import { createAdminClient, hasAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/utils/site-url";
import { ensureServerUserProfile } from "@/features/auth/services/profile.server";
import { signUpApiSchema } from "@/features/auth/schemas/auth.schema";

function buildEmailRedirectTo(redirectTo: string): string {
  const siteUrl = getSiteUrl();
  const nextPath = redirectTo.startsWith("/") ? redirectTo : ROUTES.boards;
  return `${siteUrl}${ROUTES.authCallback}?next=${encodeURIComponent(nextPath)}`;
}

function isRateLimitError(error: { code?: string; message: string }): boolean {
  return (
    error.code === "over_email_send_rate_limit" ||
    error.message.toLowerCase().includes("rate limit")
  );
}

function isExistingUserError(error: { code?: string; message: string }): boolean {
  const normalized = error.message.toLowerCase();
  return (
    error.code === "email_exists" ||
    error.code === "user_already_exists" ||
    normalized.includes("already been registered") ||
    normalized.includes("already exists")
  );
}

async function signInAndRespond(
  email: string,
  password: string,
  redirectTo: string,
) {
  const supabase = await createClient();

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    return NextResponse.json(
      {
        errorCode: isAuthError(signInError) ? signInError.code : "sign_up_failed",
        message: signInError.message,
      },
      { status: 400 },
    );
  }

  await ensureServerUserProfile();

  return NextResponse.json({
    needsEmailConfirmation: false,
    redirectTo,
    usedAdminFallback: true,
  });
}

async function createUserWithAdminFallback(
  email: string,
  password: string,
  redirectTo: string,
) {
  const admin = createAdminClient();

  const { error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (createError && !isExistingUserError(createError)) {
    return NextResponse.json(
      {
        errorCode: isAuthError(createError) ? createError.code : "sign_up_failed",
        message: createError.message,
      },
      { status: 400 },
    );
  }

  return signInAndRespond(email, password, redirectTo);
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { errorCode: "validation_failed", message: "Invalid request body." },
      { status: 400 },
    );
  }

  const parsed = signUpApiSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        errorCode: "validation_failed",
        message: parsed.error.issues[0]?.message ?? "Invalid sign-up data.",
      },
      { status: 400 },
    );
  }

  const email = parsed.data.email.trim();
  const password = parsed.data.password;
  const redirectTo =
    parsed.data.redirectTo?.startsWith("/") === true
      ? parsed.data.redirectTo
      : ROUTES.boards;

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: buildEmailRedirectTo(redirectTo),
    },
  });

  if (!error) {
    if (data.session) {
      await ensureServerUserProfile();
    }

    return NextResponse.json({
      needsEmailConfirmation: !data.session,
      redirectTo,
      usedAdminFallback: false,
    });
  }

  if (isRateLimitError(error) && hasAdminClient()) {
    return createUserWithAdminFallback(email, password, redirectTo);
  }

  if (isExistingUserError(error)) {
    return signInAndRespond(email, password, redirectTo);
  }

  return NextResponse.json(
    {
      errorCode: isAuthError(error) ? error.code : "sign_up_failed",
      message: error.message,
    },
    { status: 400 },
  );
}
