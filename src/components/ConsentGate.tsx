"use client";

import { useSyncExternalStore } from "react";
import { hasAcceptedCookies, subscribeToConsentChange } from "@/lib/cookie-consent";

// Keeps analytics <Script> tags (GA4/Meta Pixel/LinkedIn Insight) out of the
// tree entirely until the cookie banner is accepted — matching what
// CookieBanner's own text already promises. getServerSnapshot returns false
// so none of this ever renders during SSR; once mounted, it re-checks
// localStorage and re-renders if a prior visit already consented.
export function ConsentGate({ children }: { children: React.ReactNode }) {
  const accepted = useSyncExternalStore(subscribeToConsentChange, hasAcceptedCookies, () => false);
  if (!accepted) return null;
  return <>{children}</>;
}
