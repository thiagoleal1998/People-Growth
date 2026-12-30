"use client";

// Fires a conversion signal to whichever of GA4 / Meta Pixel is loaded
// (site_config.ga4_measurement_id / meta_pixel_id — see
// src/app/[locale]/layout.tsx). Both scripts load with strategy
// "afterInteractive", so a lead submitted in the first second of a page
// view could in theory beat them — every call here is defensive about
// that, not just about the scripts being absent entirely.
//
// LinkedIn Insight Tag conversions need a numeric conversion_id configured
// in LinkedIn Campaign Manager first; there's no such id in site_config
// today, so lintrk is intentionally not called here until one exists.

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export type ConversionEvent = "contact_form" | "newsletter_signup" | "resource_download" | "leadership_assessment";

const META_PIXEL_EVENT: Record<ConversionEvent, string> = {
  contact_form: "Contact",
  newsletter_signup: "Lead",
  resource_download: "Lead",
  leadership_assessment: "Lead",
};

export function trackConversion(event: ConversionEvent, params?: Record<string, string>) {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", event, params);
  } catch {}
  try {
    window.fbq?.("track", META_PIXEL_EVENT[event], params);
  } catch {}
}
