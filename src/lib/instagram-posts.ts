const MAX_INSTAGRAM_POSTS = 6;

/**
 * One post URL per line, same textarea convention as the admin/colunista
 * profile forms' other list-shaped fields (e.g. milestones). Silently drops
 * blank lines and anything past the 6th non-empty one rather than erroring
 * — pasting a couple extra lines shouldn't block saving the rest of the form.
 */
export function parseInstagramPostUrls(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && /(^|\.)instagram\.com$/.test(safeHostname(line)))
    .slice(0, MAX_INSTAGRAM_POSTS);
}

function safeHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}
