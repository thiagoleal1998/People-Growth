const DRIVE_ID_RE = /drive\.google\.com\/(?:file\/d\/([a-zA-Z0-9_-]{10,})|open\?[^#]*[?&]id=([a-zA-Z0-9_-]{10,})|uc\?[^#]*[?&]id=([a-zA-Z0-9_-]{10,}))/;

/** Resolves a Google Drive "view"/"open"/"uc" share link to Drive's own
 * thumbnail endpoint. A share link is an HTML viewer page, not the file's
 * bytes, so it never works directly as an <img src> — this renders a real
 * preview image instead, and it works for a PDF too (its first page), since
 * Drive generates that thumbnail server-side regardless of file type.
 * Requires the file's sharing to be "Anyone with the link can view"; a
 * private file still fails to fetch, just with a clear error from the
 * caller instead of a silently broken image. */
export function driveThumbnailUrl(url: string): string | null {
  const match = url.match(DRIVE_ID_RE);
  const id = match?.[1] ?? match?.[2] ?? match?.[3];
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w1000` : null;
}
