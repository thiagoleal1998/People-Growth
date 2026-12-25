import { extractYouTubeId, toYouTubeEmbedUrl } from "./youtube";

/**
 * Normalizes a pasted YouTube or Vimeo URL into an iframe-embeddable one.
 * Returns null for anything else (e.g. an Instagram Reel link, which is
 * rendered through the Instagram embed script instead — see
 * InstagramEmbedGrid.tsx — not through an iframe at all).
 */
export function toVideoEmbedUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (extractYouTubeId(trimmed)) return toYouTubeEmbedUrl(trimmed);

  try {
    const parsed = new URL(trimmed);
    if (/(^|\.)vimeo\.com$/.test(parsed.hostname)) {
      if (parsed.hostname === "player.vimeo.com") return trimmed;
      const id = parsed.pathname.split("/").filter(Boolean).pop();
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    return null;
  }

  return null;
}

export function isInstagramUrl(url: string): boolean {
  try {
    return /(^|\.)instagram\.com$/.test(new URL(url.trim()).hostname);
  } catch {
    return false;
  }
}
