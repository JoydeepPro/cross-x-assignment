export const ROUTES = {
  home: "/",
  login: "/login",
  signup: "/signup",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  authCallback: "/auth/callback",
  boards: "/boards",
  board: "/board",
  invite: "/invite",
} as const;

export function boardDetailPath(boardId: string): string {
  return `${ROUTES.board}/${boardId}`;
}

export function invitePath(token: string): string {
  return `${ROUTES.invite}/${token}`;
}

export const PUBLIC_ROUTES = [
  ROUTES.home,
  ROUTES.login,
  ROUTES.signup,
  ROUTES.forgotPassword,
  ROUTES.resetPassword,
  ROUTES.authCallback,
] as const;

const AUTH_ENTRY_ROUTES = [
  ROUTES.login,
  ROUTES.signup,
  ROUTES.forgotPassword,
] as const;

export function isAuthEntryRoute(pathname: string): boolean {
  return (AUTH_ENTRY_ROUTES as readonly string[]).includes(pathname);
}

export const PROTECTED_ROUTE_PREFIXES = ["/boards", "/board", "/invite"] as const;

export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function isPublicRoute(pathname: string): boolean {
  return (PUBLIC_ROUTES as readonly string[]).includes(pathname);
}
