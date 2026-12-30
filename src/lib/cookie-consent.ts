"use client";

// Shared between CookieBanner (writes) and ConsentGate (reads) so accepting
// the banner in one tab updates the gate in the same tab immediately —
// the native "storage" event only fires in *other* tabs, not the one that
// called localStorage.setItem, so a custom event covers the same-tab case.
export const CONSENT_STORAGE_KEY = "cookie-consent";
const CONSENT_EVENT = "cookie-consent-change";

export function hasAcceptedCookies(): boolean {
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function acceptCookies() {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, "accepted");
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function subscribeToConsentChange(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CONSENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CONSENT_EVENT, callback);
  };
}
