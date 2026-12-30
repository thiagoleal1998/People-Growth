import { extractYouTubeId, toYouTubeEmbedUrl, getYouTubeThumbnail } from "@/lib/youtube";

// Shared with the editor's highlight mark so a passage looks the same while
// being written as it does when published. The look (and the scroll-linked
// marker sweep) lives in globals.css, not inline, so the animation can use
// a keyframes rule.
export const HIGHLIGHT_CLASS = "brand-highlight";

// Only ever runs from a genuine click on the thumbnail, so starting with sound
// is allowed by browsers' autoplay policy (a user gesture).
function withClickAutoplay(embedUrl: string): string {
  try {
    const url = new URL(embedUrl);
    url.searchParams.set("autoplay", "1");
    return url.toString();
  } catch {
    return embedUrl;
  }
}

function escapeHtmlEntities(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Blocks script-executing link/image targets (`javascript:`, `data:` HTML
// smuggling, etc.) regardless of caller — no legitimate link or image in
// this app (always an external http(s) URL, or a Storage upload for
// images) ever needs one of these schemes, so rejecting them can't break
// real content.
const DANGEROUS_URL_SCHEME_RE = /^\s*(javascript|data|vbscript|file):/i;
function isDangerousUrl(url: string): boolean {
  return DANGEROUS_URL_SCHEME_RE.test(url);
}

// The same ids are produced for the section list and for the headings they
// link to, so both sides must walk "## " headings in document order.
export function headingSlug(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Strips the inline emphasis markers a heading might carry (bold, italic,
// underline, highlight) down to plain text — both for what's shown in a
// table of contents and for the id it slugs to (headingSlug() discards
// punctuation either way, so stripping first vs. not produces the same id
// for any heading with spaces between words; the two must still run the
// same strip, since renderMarkdownLite's own h2 id generation does too).
function stripHeadingEmphasis(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/_(.+?)_/g, "$1")
    .replace(/\+\+(.+?)\+\+/g, "$1")
    .replace(/==(.+?)==/g, "$1");
}

// Columnists often number chapter headings ("1. ", "1- ", "1) ") for the
// reading flow of the article itself — left in the heading as rendered in
// the article body, but stripped from what a table of contents displays,
// since those already show their own position (a numbered badge, or just
// list order) and showing both reads oddly ("2  2. A entrada...").
function stripLeadingNumber(text: string): string {
  return text.replace(/^\d+\s*[.\-)]\s*/, "").trim();
}

export function extractH2Headings(text: string): { id: string; title: string }[] {
  const seen = new Map<string, number>();
  const headings: { id: string; title: string }[] = [];
  for (const match of text.replace(/\r\n?/g, "\n").matchAll(/^## (.+)$/gm)) {
    // The id is slugged from the emphasis-stripped (but still numbered)
    // text — it must match what renderMarkdownLite's own h2 id generation
    // produces, which never strips the leading number, or the anchor
    // links here would point at ids that don't exist on the page.
    const plain = stripHeadingEmphasis(match[1]).trim();
    const title = stripLeadingNumber(plain);
    // A "## Fontes" (or "## Bibliografia"/"## Referências") heading is the
    // citation section, not a content chapter — never belongs in a table
    // of contents or the home hero's chapter strip.
    if (!title || SOURCE_HEADING_RE.test(title)) continue;
    headings.push({ id: uniqueId(headingSlug(plain), seen), title });
  }
  return headings;
}

function uniqueId(base: string, seen: Map<string, number>): string {
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

// One cell of a ":::grid-N" block (see renderMarkdownLite) — deliberately
// not the same builder the standalone image regex uses: a grid cell has no
// "{w:NN}" width handle (meaningless once the column is already split into
// 2-3) and no outer margin (the grid's own `gap` spaces the cells, and
// `article-img-figure`'s mobile-full-width override doesn't apply here —
// the whole grid collapses to one column on mobile instead, see globals.css).
function buildGridFigureHtml(alt: string, url: string, credit: string | undefined, source: string | undefined): string {
  if (isDangerousUrl(url)) return "";
  const captionLine = alt ? `<span style="display:block">${alt}</span>` : "";
  const creditLine = credit ? `<span style="display:block;margin-top:0.25rem;font-size:0.75rem;color:var(--site-faint)">Créditos: ${credit}</span>` : "";
  const sourceLine = source ? `<span style="display:block;margin-top:0.25rem;font-size:0.75rem;color:var(--site-faint)">Fonte: ${source}</span>` : "";
  const figcaption = alt || credit || source ? `<figcaption style="margin-top:0.625rem;font-size:0.8125rem;color:var(--site-muted);text-align:center">${captionLine}${creditLine}${sourceLine}</figcaption>` : "";
  return `<figure style="margin:0"><img src="${url}" alt="${alt}" tabindex="0" role="button" aria-label="Ampliar imagem" style="width:100%;border-radius:0.75rem;display:block;cursor:zoom-in" />${figcaption}</figure>`;
}

export function renderMarkdownLite(text: string, options: { anchorHeadings?: boolean; escapeHtml?: boolean } = {}): string {
  const headingIds = new Map<string, number>();
  // URLs (in images/links) commonly contain "_" — signed CDN tokens
  // especially (Globo's image URLs, for one, routinely do). If the
  // rendered <img>/<a> tag were left inline, the bold/italic/underline
  // regexes further down would run over its src/href text too and see
  // markdown emphasis markers that were never meant as such, mangling the
  // URL. Each image/link is rendered immediately but stashed behind an
  // opaque placeholder token (built from a NUL character, which can never
  // occur in text columnists write) so later regexes have nothing to misread, then
  // swapped back in at the very end.
  const NUL = String.fromCharCode(0);
  const blocks: string[] = [];
  const protect = (prefix: "FIG" | "LNK", html: string): string => {
    const token = NUL + prefix + blocks.length + NUL;
    blocks.push(html);
    return token;
  };

  // Windows-style "\r\n" line endings (possible in stored content from
  // before the WYSIWYG editor, or from certain paste/import sources) break
  // every "\n\n"-based paragraph/list/quote split below, since "\r" sits
  // between the two "\n" characters they're looking for. Normalizing first
  // makes every downstream regex CRLF-agnostic.
  // Callers whose content comes from a wider, less-vetted pool of accounts
  // than article authors (internal support tickets, see markdown-lite's own
  // module-level callers) pass escapeHtml so any literal HTML the user typed
  // becomes inert text before any of the regexes below turn markdown-lite
  // syntax into real tags — same ordering renderChatText already uses.
  let html = (options.escapeHtml ? escapeHtmlEntities(text) : text)
    .replace(/\r\n?/g, "\n")
    // ":::grid-2" / ":::grid-3" fenced block — N photos side by side (the
    // editor's "Fotos lado a lado" toolbar button inserts this; nothing
    // stops someone from typing it by hand too). Must run before the
    // single-image regex below, same reasoning as !video/!gif: it shares
    // the "![alt](url)" shape for each line inside the fence, so the plain
    // image regex would otherwise consume them as standalone full-width
    // figures before this ever sees the fence markers. Each inner line
    // reuses the exact same "![alt](url "credito" "fonte")" attribute
    // syntax as a standalone image — no separate dialect to parse — but
    // skips the "{w:NN}" width handle, which is meaningless as a percentage
    // of a column that's already been split into 2 or 3.
    .replace(/^:::grid-([23])\n([\s\S]*?)\n:::$/gm, (_match, cols: string, inner: string) => {
      const images: string[] = [];
      const imgRe = /!\[([^\]]*)\]\(((?:[^\s()]|\([^()]*\))+)(?:\s+"([^"]*)")?(?:\s+"([^"]*)")?\)/g;
      let m: RegExpExecArray | null;
      while ((m = imgRe.exec(inner))) images.push(buildGridFigureHtml(m[1], m[2], m[3], m[4]));
      if (images.length === 0) return "";
      return protect("FIG", `<div class="article-img-grid-${cols}">${images.join("")}</div>`);
    })
    .replace(/^### (.+)$/gm, '<h3 style="font-size:1.25rem;font-weight:800;color:var(--site-text);margin:1.75rem 0 0.875rem">$1</h3>\n')
    .replace(/^## (.+)$/gm, (_match, title: string) => {
      const plain = stripHeadingEmphasis(title).trim();
      const id = options.anchorHeadings ? ` id="${uniqueId(headingSlug(plain), headingIds)}"` : "";
      return `<h2${id} style="font-size:1.5rem;font-weight:800;color:var(--site-text);margin:2rem 0 1rem;scroll-margin-top:7rem">${title}</h2>\n`;
    })
    // "!video[caption](url)" — a YouTube link pasted inline in the body,
    // shown as a click-to-play thumbnail (same facade pattern as
    // VideoFacade.tsx, re-implemented in plain HTML/inline JS here since
    // this output is a static string, not a React tree). Must run before
    // the image regex since it shares the "[alt](url)" shape. A url that
    // isn't a recognized YouTube link falls back to a plain text link
    // instead of silently vanishing.
    .replace(/!video\[([^\]]*)\]\(((?:[^\s()]|\([^()]*\))+)\)/g, (_match, caption: string, url: string) => {
      if (isDangerousUrl(url)) return "";
      const videoId = extractYouTubeId(url);
      if (!videoId) {
        return protect("LNK", `<a href="${url}" style="color:#315E9C;font-weight:600;text-decoration:underline">${caption || url}</a>`);
      }
      const thumbnail = getYouTubeThumbnail(url);
      const autoplaySrc = withClickAutoplay(toYouTubeEmbedUrl(url));
      const figcaption = caption ? `<figcaption style="margin-top:0.625rem;font-size:0.8125rem;color:var(--site-muted);text-align:center">${caption}</figcaption>` : "";
      return protect(
        "FIG",
        `<figure style="margin:2rem 0"><div style="position:relative;padding-top:56.25%;border-radius:0.75rem;overflow:hidden"><button type="button" aria-label="Reproduzir vídeo${caption ? `: ${caption}` : ""}" data-embed-src="${autoplaySrc}" style="position:absolute;inset:0;width:100%;height:100%;border:none;padding:0;cursor:pointer;background-color:#000;${thumbnail ? `background-image:url('${thumbnail}');background-size:cover;background-position:center;` : ""}display:flex;align-items:center;justify-content:center" onclick="var f=document.createElement('iframe');f.src=this.dataset.embedSrc;f.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';f.allowFullscreen=true;f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:none';this.replaceWith(f);"><span style="width:4.5rem;height:4.5rem;border-radius:50%;background-color:rgba(49, 94, 156,0.9);display:flex;align-items:center;justify-content:center;box-shadow:0 8px 32px -4px rgba(0,0,0,0.5)"><svg width="26" height="26" viewBox="0 0 24 24" fill="white" style="margin-left:3px"><path d="M8 5v14l11-7z"/></svg></span></button></div>${figcaption}</figure>`
      );
    })
    // "!gif[alt](url "credito" "fonte")" — a looping muted video, for links
    // that only LOOK like a still ".gif" but are actually served as video
    // (common on news CDNs: the file is really an mp4, which an <img> tag
    // can't display at all — broken icon, no error). Same two optional
    // quoted slots as images. Must run before the image regex since it
    // shares the "[alt](url)" shape.
    .replace(/!gif\[([^\]]*)\]\(((?:[^\s()]|\([^()]*\))+)(?:\s+"([^"]*)")?(?:\s+"([^"]*)")?\)/g, (_match, alt: string, url: string, credit: string | undefined, source: string | undefined) => {
      if (isDangerousUrl(url)) return "";
      const captionLine = alt ? `<span style="display:block">${alt}</span>` : "";
      const creditLine = credit ? `<span style="display:block;margin-top:0.25rem;font-size:0.75rem;color:var(--site-faint)">Créditos: ${credit}</span>` : "";
      const sourceLine = source ? `<span style="display:block;margin-top:0.25rem;font-size:0.75rem;color:var(--site-faint)">Fonte: ${source}</span>` : "";
      const figcaption = alt || credit || source ? `<figcaption style="margin-top:0.625rem;font-size:0.8125rem;color:var(--site-muted);text-align:center">${captionLine}${creditLine}${sourceLine}</figcaption>` : "";
      return protect("FIG", `<figure style="margin:2rem 0"><video src="${url}" autoplay loop muted playsinline style="width:100%;border-radius:0.75rem;display:block"></video>${figcaption}</figure>`);
    })
    // Images must run before the link regex below — "![alt](url)" contains
    // a "[alt](url)" substring that the link pattern would otherwise eat.
    // Two optional quoted slots after the url — "![alt](url "credito" "fonte")"
    // — carry the credit and source lines shown under the image. A single
    // quoted slot is the older format (credit only), kept for old articles.
    // The url group allows one level of balanced parens — plain "[^)]+"
    // stops at the FIRST ")", which breaks real-world URLs that contain
    // one (many CDNs, including Globo's, encode image filters like
    // "filters:strip_icc()" directly in the path).
    // An optional "{w:NN}" right after the ")" sets the image's width as a
    // percentage of the text column (set by dragging its handle in the
    // editor); without it the image fills the column as before.
    .replace(/!\[([^\]]*)\]\(((?:[^\s()]|\([^()]*\))+)(?:\s+"([^"]*)")?(?:\s+"([^"]*)")?\)(?:\{w:(\d{1,3})\})?/g, (_match, alt: string, url: string, credit: string | undefined, source: string | undefined, widthPct: string | undefined) => {
      if (isDangerousUrl(url)) return "";
      const captionLine = alt ? `<span style="display:block">${alt}</span>` : "";
      const creditLine = credit ? `<span style="display:block;margin-top:0.25rem;font-size:0.75rem;color:var(--site-faint)">Créditos: ${credit}</span>` : "";
      const sourceLine = source ? `<span style="display:block;margin-top:0.25rem;font-size:0.75rem;color:var(--site-faint)">Fonte: ${source}</span>` : "";
      const figcaption = alt || credit || source ? `<figcaption style="margin-top:0.625rem;font-size:0.8125rem;color:var(--site-muted);text-align:center">${captionLine}${creditLine}${sourceLine}</figcaption>` : "";
      const width = widthPct ? Math.min(100, Math.max(10, Number(widthPct))) : 100;
      // class (not just the inline width above) so a mobile media query can
      // force full width regardless of what the columnist picked for desktop —
      // a modest percentage of an already-narrow phone column reads as tiny.
      return protect("FIG", `<figure class="article-img-figure" style="margin:2rem auto;width:${width}%"><img src="${url}" alt="${alt}" tabindex="0" role="button" aria-label="Ampliar imagem" style="width:100%;border-radius:0.75rem;display:block;cursor:zoom-in" />${figcaption}</figure>`);
    })
    // Same balanced-parens allowance as the image url above.
    .replace(/\[([^\]]+)\]\(((?:[^\s()]|\([^()]*\))+)\)/g, (_match, linkText: string, url: string) => {
      const label = linkText.replace(/^\+\+|\+\+$/g, "");
      if (isDangerousUrl(url)) return label;
      return protect("LNK", `<a href="${url}" style="color:#315E9C;font-weight:600;text-decoration:underline">${label}</a>`);
    })
    .replace(/\*\*(.+?)\*\*/g, '<strong style="font-weight:700;color:var(--site-text)">$1</strong>')
    // "==texto==" — a brand-tinted highlighter mark, for passages the
    // columnist wants to stand out inside the body.
    .replace(/==(.+?)==/g, `<mark class="${HIGHLIGHT_CLASS}">$1</mark>`)
    // Underline has no standard markdown syntax, so it uses its own marker.
    // Both this and italic run after bold, so a lone "_" or "+" left over
    // from bold's "**" never gets misread as one of these.
    .replace(/\+\+(.+?)\+\+/g, "<u>$1</u>")
    .replace(/_(.+?)_/g, "<em>$1</em>");

  // Consecutive "> …" lines become a pull-quote. A trailing "— Attribution"
  // line is pulled out and shown smaller, under the quote itself.
  html = html.replace(/(?:^>\s?.*$\n?)+/gm, (block) => {
    const lines = block.trim().split("\n").map((line) => line.replace(/^>\s?/, ""));
    let attribution: string | null = null;
    if (lines.length > 1 && /^—\s+/.test(lines[lines.length - 1])) {
      attribution = lines.pop()!.replace(/^—\s+/, "");
    }
    const quoteText = lines.join(" ");
    return `<blockquote style="position:relative;margin:2rem 0;padding:0.5rem 1rem 0.5rem 2.75rem;border-left:3px solid #315E9C">
      <span style="position:absolute;left:0.5rem;top:-0.5rem;font-size:3rem;line-height:1;color:#315E9C;font-family:Georgia,serif;font-weight:800">&ldquo;</span>
      <p style="font-size:1.1875rem;font-weight:700;font-style:italic;color:var(--site-text);line-height:1.5;margin:0">${quoteText}</p>
      ${attribution ? `<p data-speech-skip="1" style="margin:0.625rem 0 0;font-size:0.875rem;font-weight:700;color:var(--site-muted)">— ${attribution}</p>` : ""}
    </blockquote>\n\n`;
  });

  // Consecutive "1. …" lines become an <ol>. list-style is set explicitly
  // (not just left to the browser default) because Tailwind's preflight
  // reset zeroes it globally on every <ul>/<ol> — without it the markers
  // silently don't render anywhere this HTML is dropped in via
  // dangerouslySetInnerHTML, only inside the editor (which has its own
  // scoped ".tiptap-content ul/ol" override, see globals.css).
  // The matched span consumes one of the two "\n"s that originally separated
  // this list from whatever comes after it (each line's own trailing "\n" is
  // part of the match) — forcing two newlines back after the closing tag,
  // same as the blockquote block above, guarantees the paragraph splitter
  // below still sees a real block boundary regardless of how many blank
  // lines followed in the source.
  html = html.replace(/(?:^\d+\.\s+.+$\n?)+/gm, (block) => {
    const items = block.trim().split("\n").map((line) => line.replace(/^\d+\.\s+/, ""));
    return `<ol style="padding-left:1.5rem;margin:1rem 0;list-style:decimal;display:flex;flex-direction:column;gap:0.75rem">${items
      .map((i) => `<li>${i}</li>`)
      .join("")}</ol>\n\n`;
  });

  // Consecutive "- …" lines become a <ul>
  html = html.replace(/(?:^-\s+.+$\n?)+/gm, (block) => {
    const items = block.trim().split("\n").map((line) => line.replace(/^-\s+/, ""));
    return `<ul style="padding-left:1.5rem;margin:1rem 0;list-style:disc">${items
      .map((i) => `<li style="margin-bottom:0.5rem">${i}</li>`)
      .join("")}</ul>\n\n`;
  });

  // Remaining blank-line-separated blocks become paragraphs. A block that
  // is nothing but a single image placeholder stays a bare <figure> (its
  // own visual block); everything else — including a block that's nothing
  // but a link — gets wrapped in a <p>, matching prior behavior.
  const figTokenRe = new RegExp(`^${NUL}FIG\\d+${NUL}$`);
  const renderedBlocks = html.split(/\n\n+/).map((block) => {
    const trimmed = block.trim();
    if (!trimmed) return "";
    if (figTokenRe.test(trimmed)) return trimmed;
    if (/^<(h2|h3|ul|ol|blockquote)/.test(trimmed)) return trimmed;
    return `<p style="margin:0 0 1.25rem">${trimmed}</p>`;
  });

  // A "## Fontes principais" / "## Bibliografia" heading and whatever
  // follows it (until the next heading) used to read as a plain
  // paragraph/list like any other — nothing marked it as a block of
  // citations rather than body text, and its links opened in the same tab,
  // taking the reader off the article. Grouped using these EXACT block
  // boundaries (rather than re-deriving them from the assembled HTML string
  // via regex, which — tried first — silently failed to find anything on
  // any article long/varied enough to contain a block shape the
  // reconstruction regex didn't perfectly round-trip, since one mismatch
  // anywhere in the whole document discarded the grouping everywhere).
  groupSourceSections(renderedBlocks, blocks);

  const rendered = renderedBlocks.join("");
  const tokenRe = new RegExp(`${NUL}(?:FIG|LNK)(\\d+)${NUL}`, "g");
  return rendered.replace(tokenRe, (_match, index: string) => blocks[Number(index)]);
}

// Matched against the WHOLE heading text, not just a substring — a heading
// like "Depois das fontes" or "As fontes do problema" merely mentions the
// word and isn't a citations section. An image's own "Fonte: ..." credit
// line (rendered as a <figcaption><span>, never a heading) is a different
// thing entirely and is never touched by this.
const SOURCE_HEADING_RE = /^(fontes?(\s+principais)?|bibliografia|refer[êe]ncias?)\s*:?$/i;

// Mutates `renderedBlocks` in place, merging a matched heading with every
// block after it up to the next heading into one wrapped, tinted group, and
// mutates the matching entries of `protectedBlocks` (the shared protect()
// array — see renderMarkdownLite) so every link inside that group opens in
// a new tab. Each link's protect() call gets its own array index, so
// rewriting specific indices here can never affect a link anywhere else in
// the document.
function groupSourceSections(renderedBlocks: string[], protectedBlocks: string[]): void {
  const NUL = String.fromCharCode(0);
  const lnkTokenRe = new RegExp(`${NUL}LNK(\\d+)${NUL}`, "g");

  for (let i = 0; i < renderedBlocks.length; i++) {
    const headingMatch = renderedBlocks[i].match(/^<h[23][^>]*>([\s\S]*?)<\/h[23]>$/);
    // Columnists don't reliably use "## Fontes" — plenty just bold the word
    // ("**Fontes**" or "**FONTES**") as a paragraph of its own instead of a
    // real heading. Treat a paragraph that's nothing but a single bold run
    // the same way, so the design applies regardless of which one they used.
    const boldOnlyMatch = renderedBlocks[i].match(/^<p[^>]*><strong[^>]*>([\s\S]*?)<\/strong><\/p>$/);
    const headingText = headingMatch
      ? headingMatch[1].replace(/<[^>]+>/g, "").trim()
      : boldOnlyMatch
        ? boldOnlyMatch[1].replace(/<[^>]+>/g, "").trim()
        : null;
    if (!headingText || !SOURCE_HEADING_RE.test(headingText)) continue;

    const groupStart = i;
    let groupEnd = i + 1;
    while (groupEnd < renderedBlocks.length && !/^<h[23]/.test(renderedBlocks[groupEnd])) groupEnd++;

    const groupHtml = renderedBlocks.slice(groupStart, groupEnd).join("");
    let match: RegExpExecArray | null;
    lnkTokenRe.lastIndex = 0;
    while ((match = lnkTokenRe.exec(groupHtml))) {
      const idx = Number(match[1]);
      if (!/\btarget=/.test(protectedBlocks[idx])) {
        protectedBlocks[idx] = protectedBlocks[idx].replace(/<a\s+href="/, '<a target="_blank" rel="noopener noreferrer" href="');
      }
    }

    const styledHeading = renderedBlocks[groupStart].replace(/style="([^"]*)"/, 'style="$1;margin-top:0;font-size:1rem;text-transform:uppercase"');
    const rest = renderedBlocks.slice(groupStart + 1, groupEnd).join("");
    // Collapse the whole group into its first slot and blank out the rest
    // (rather than splicing them out) so the outer loop's indices stay
    // valid — the blanked slots just contribute nothing once joined.
    renderedBlocks[groupStart] =
      `<div style="background-color:rgba(49, 94, 156,0.05);border:1px solid rgba(49, 94, 156,0.15);border-top:2px solid #315E9C;border-radius:0.75rem;padding:0.25rem 1.5rem 1.25rem;margin:2rem 0;font-size:0.9rem;color:var(--site-text-secondary)">${styledHeading}${rest}</div>`;
    for (let j = groupStart + 1; j < groupEnd; j++) renderedBlocks[j] = "";
    i = groupEnd - 1;
  }
}

/** Plain-text version of the article body, for the text-to-speech reader —
 * strips markdown-lite syntax so the browser doesn't read symbols aloud. */
export function stripMarkdownLite(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/^>\s?—\s+.+$/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/^#{2,3}\s+/gm, "")
    .replace(/^[-\d]+\.?\s+/gm, "")
    .replace(/^:::grid-[23]\n[\s\S]*?\n:::$/gm, "")
    .replace(/!video\[[^\]]*\]\((?:[^\s()]|\([^()]*\))+\)/g, "")
    .replace(/!gif\[[^\]]*\]\((?:[^\s()]|\([^()]*\))+(?:\s+"[^"]*")?(?:\s+"[^"]*")?\)/g, "")
    .replace(/!\[[^\]]*\]\((?:[^\s()]|\([^()]*\))+(?:\s+"[^"]*")?(?:\s+"[^"]*")?\)(?:\{w:\d{1,3}\})?/g, "")
    .replace(/\[([^\]]+)\]\((?:[^\s()]|\([^()]*\))+\)/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/==(.+?)==/g, "$1")
    .replace(/\+\+(.+?)\+\+/g, "$1")
    .replace(/_(.+?)_/g, "$1")
    .replace(/\n{2,}/g, ". ")
    .replace(/\n/g, " ")
    .trim();
}

// A much smaller dialect for chat messages (Mensagens): just bold/italic,
// no headings/images/quotes — those would blow up a small chat bubble, and
// nobody needs them for a one-line reply. Unlike article bodies (written by
// vetted columnists through the CMS, never escaped), message senders are a
// wider pool of day-to-day logins, so this escapes HTML first and only then
// applies the markers, closing off any chance of injecting markup through a
// chat message. `lists` is opt-in (used by the columnist portfolio's project
// blurb, see ProjectCard) rather than always-on, so chat bubbles keep their
// original, deliberately plain-text-only behavior.
export function renderChatText(text: string, options: { lists?: boolean } = {}): string {
  const escaped = escapeHtmlEntities(text.replace(/\r\n?/g, "\n"));
  let html = escaped
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/_(.+?)_/g, "<em>$1</em>");

  if (options.lists) {
    html = html
      .replace(/(?:^\d+\.\s+.+$\n?)+/gm, (block) => {
        const items = block.trim().split("\n").map((line) => line.replace(/^\d+\.\s+/, ""));
        return `<ol style="padding-left:1.25rem;margin:0.375rem 0;list-style:decimal">${items.map((i) => `<li>${i}</li>`).join("")}</ol>`;
      })
      .replace(/(?:^-\s+.+$\n?)+/gm, (block) => {
        const items = block.trim().split("\n").map((line) => line.replace(/^-\s+/, ""));
        return `<ul style="padding-left:1.25rem;margin:0.375rem 0;list-style:disc">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
      });
  }

  return html.replace(/\n/g, "<br>");
}

// Converts rich text pasted from another app (Word, Google Docs, Notion —
// anywhere that puts an HTML copy of the selection on the clipboard
// alongside the plain-text one) into this same small chat/portfolio dialect,
// so pasting a bold word or a bullet list keeps looking that way instead of
// arriving as flattened plain text. Deliberately only understands the marks
// renderChatText's `lists` mode can render back (bold, italic, numbered and
// bulleted lists) — anything else (headings, images, links, tables) is
// unwrapped to its plain text content rather than silently dropped.
// Browser-only (needs DOMParser); never called from a Server Component.
export function htmlToMarkdownLite(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");

  const inline = (node: ChildNode): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
    if (node.nodeType !== Node.ELEMENT_NODE) return "";
    const el = node as HTMLElement;
    if (el.tagName === "BR") return "\n";
    const inner = Array.from(el.childNodes).map(inline).join("");
    if (!inner.trim()) return inner;
    if (el.tagName === "STRONG" || el.tagName === "B") return `**${inner}**`;
    if (el.tagName === "EM" || el.tagName === "I") return `_${inner}_`;
    return inner;
  };

  const block = (el: Element): string => {
    if (el.tagName === "UL" || el.tagName === "OL") {
      const items = Array.from(el.children).filter((child) => child.tagName === "LI");
      return items
        .map((li, i) => `${el.tagName === "OL" ? `${i + 1}. ` : "- "}${Array.from(li.childNodes).map(inline).join("").trim()}`)
        .join("\n");
    }
    if (/^(P|DIV|H[1-6])$/.test(el.tagName)) {
      return Array.from(el.childNodes).map(inline).join("").trim();
    }
    return Array.from(el.children)
      .map(block)
      .filter(Boolean)
      .join("\n\n");
  };

  const blocks = Array.from(doc.body.children)
    .map(block)
    .filter((b) => b.trim());
  if (blocks.length > 0) return blocks.join("\n\n");
  // No recognizable block elements (e.g. a plain inline selection) — read
  // the body's own child nodes directly instead of returning nothing.
  return Array.from(doc.body.childNodes).map(inline).join("").trim();
}

// There's no UI field for this — it's always derived from the word count,
// at a standard 200 words/minute silent-reading pace, same as most
// newsrooms' CMSs use. Every save must recompute it (never carry over the
// old value) since the content itself may have changed.
export function calculateReadTime(content: string): number {
  const wordCount = stripMarkdownLite(content).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(wordCount / 200));
}
