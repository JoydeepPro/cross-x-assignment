import { type EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";

import { ROUTES } from "@/constants/routes";
import { createRouteHandlerClient } from "@/lib/supabase/route-handler";
import { getRequestOrigin } from "@/lib/utils/site-url";

function loginErrorRedirect(origin: string, code = "auth_callback_failed") {
  return NextResponse.redirect(`${origin}${ROUTES.login}?error=${code}`);
}

function resolveNextPath(
  next: string | null,
  type: string | null,
): string {
  if (next?.startsWith("/")) {
    return next;
  }

  if (type === "recovery") {
    return ROUTES.resetPassword;
  }

  return ROUTES.boards;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const origin = getRequestOrigin(request);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const next = resolveNextPath(searchParams.get("next"), type);

  if (searchParams.get("error") || searchParams.get("error_description")) {
    return loginErrorRedirect(origin);
  }

  if (!code && !(tokenHash && type)) {
    return loginErrorRedirect(origin);
  }

  const response = NextResponse.redirect(`${origin}${next}`);
  const supabase = createRouteHandlerClient(request, response);

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as EmailOtpType,
    });

    if (error) {
      return loginErrorRedirect(origin);
    }
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      return loginErrorRedirect(origin);
    }
  }

  return response;
}
