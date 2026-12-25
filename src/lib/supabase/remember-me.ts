// "Manter conectado" support, shared by the browser client, the server
// client, and proxy.ts's middleware refresh. All three rewrite Supabase's
// own auth cookies on every token refresh, and @supabase/ssr's cookie writer
// hardcodes `maxAge` to its own ~400-day default on every single write,
// ignoring any `cookieOptions.maxAge` passed at client creation time — so
// the only way to actually control the auth cookie's lifetime is to
// override `options.maxAge` ourselves at the point each `setAll` callback
// writes it, which is what withRememberMePolicy does. Driven by this plain
// (non-Supabase) marker cookie, readable by each surface on its own.
export const REMEMBER_ME_COOKIE = "festina-remember-me";
const REMEMBER_ME_MAX_AGE = 60 * 60 * 24 * 14; // 14 dias

export function withRememberMePolicy<T extends { maxAge?: number }>(
  options: T | undefined,
  remember: boolean
): Omit<T, "maxAge"> & { maxAge?: number } {
  const rest = { ...(options ?? {}) } as T;
  delete rest.maxAge;
  // When not remembering, omitting maxAge entirely makes it a browser-session
  // cookie (cleared when the browser fully closes) instead of the SDK's
  // long-lived default.
  return remember ? { ...rest, maxAge: REMEMBER_ME_MAX_AGE } : rest;
}

export function rememberMeMarkerOptions(remember: boolean) {
  return remember
    ? { path: "/", sameSite: "lax" as const, maxAge: REMEMBER_ME_MAX_AGE }
    : { path: "/", sameSite: "lax" as const, maxAge: 0 };
}

// Called from the login form, before signInWithPassword, so the marker is
// already in place by the time the Supabase browser client writes its own
// auth cookies for the first time.
export function setRememberMeMarker(remember: boolean) {
  const options = rememberMeMarkerOptions(remember);
  document.cookie = `${REMEMBER_ME_COOKIE}=1; Path=${options.path}; Max-Age=${options.maxAge}; SameSite=${options.sameSite}`;
}
