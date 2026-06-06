import { type NextRequest, NextResponse } from "next/server";

import {
  ROUTES,
  isAuthEntryRoute,
  isProtectedRoute,
} from "@/constants/routes";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const { response, user } = await updateSession(request);

  if (isProtectedRoute(pathname) && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = ROUTES.login;
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthEntryRoute(pathname) && user) {
    const boardsUrl = request.nextUrl.clone();
    boardsUrl.pathname = ROUTES.boards;
    boardsUrl.search = "";
    return NextResponse.redirect(boardsUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
