import sharp from "sharp";
import { createAdminClient } from "./server";

const BUCKET = "site-assets";

// SVGs are vector (converting is pointless) and GIFs are usually animated
// (a naive webp conversion would silently drop the animation) — everything
// else gets converted to webp to keep the site light.
const SKIP_CONVERSION_TYPES = new Set(["image/svg+xml", "image/gif"]);

const MAX_BYTES = 1024 * 1024; // 1MB
const MAX_SKIP_CONVERSION_BYTES = 3 * 1024 * 1024; // SVG/GIF pass through as-is, so cap raw size instead

// A GIF's real format is its first 6 bytes ("GIF87a"/"GIF89a"), independent
// of whatever Content-Type the browser's <input type="file"> happened to
// report — same spoofing concern uploadPublicAudio's sniffAudioContentType
// already guards against for voice messages.
function looksLikeGif(bytes: Buffer): boolean {
  if (bytes.length < 6) return false;
  const header = bytes.toString("ascii", 0, 6);
  return header === "GIF87a" || header === "GIF89a";
}

// SVG has no fixed magic bytes to sniff (it's XML text), so a spoofed
// Content-Type can't be caught that way — but a *valid* SVG is itself the
// attack surface here: unlike an <img src="file.svg">, navigating straight
// to the Storage bucket's public URL renders it as a full document and
// executes any embedded <script>, inline event handler ("onload=") or
// "javascript:" URI. Stripping those (rather than just validating the
// file looks like XML/SVG) is what actually closes the stored-XSS risk.
function sanitizeSvg(text: string): string | null {
  if (!/^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(text)) return null;
  return text
    .replace(/<script[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject\s*>/gi, "")
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son\w+\s*=\s*'[^']*'/gi, "")
    .replace(/(\shref\s*=\s*)(["'])\s*javascript:[^"']*\2/gi, "$1$2#$2")
    .replace(/(\sxlink:href\s*=\s*)(["'])\s*javascript:[^"']*\2/gi, "$1$2#$2");
}

export async function uploadPublicImage(
  file: FormDataEntryValue | null,
  folder: string
): Promise<{ url: string | null; error: string | null }> {
  if (!(file instanceof File) || file.size === 0) return { url: null, error: null };

  if (SKIP_CONVERSION_TYPES.has(file.type) && file.size > MAX_SKIP_CONVERSION_BYTES) {
    return { url: null, error: "Arquivo muito grande (máximo 3MB para SVG/GIF)." };
  }

  const admin = await createAdminClient();

  let body: Buffer | File = file;
  let ext = file.name.split(".").pop()?.toLowerCase() || "png";
  let contentType = file.type || undefined;

  if (file.type === "image/svg+xml") {
    const sanitized = sanitizeSvg(Buffer.from(await file.arrayBuffer()).toString("utf-8"));
    if (sanitized === null) return { url: null, error: "Arquivo não reconhecido como SVG válido." };
    body = Buffer.from(sanitized, "utf-8");
    ext = "svg";
    contentType = "image/svg+xml";
  } else if (file.type === "image/gif") {
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!looksLikeGif(buffer)) return { url: null, error: "Arquivo não reconhecido como GIF válido." };
    body = buffer;
    ext = "gif";
    contentType = "image/gif";
  } else if (!SKIP_CONVERSION_TYPES.has(file.type)) {
    try {
      const inputBuffer = Buffer.from(await file.arrayBuffer());
      let quality = 82;
      let converted = await sharp(inputBuffer).webp({ quality }).toBuffer();
      while (converted.length > MAX_BYTES && quality > 35) {
        quality -= 15;
        converted = await sharp(inputBuffer).webp({ quality }).toBuffer();
      }
      if (converted.length > MAX_BYTES) {
        // Still too big even at low quality — the image is probably huge in
        // pixel dimensions, so scale it down too instead of degrading further.
        converted = await sharp(inputBuffer).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 60 }).toBuffer();
      }
      if (converted.length > MAX_BYTES) {
        return { url: null, error: "Não foi possível reduzir a imagem para menos de 1MB. Tente uma imagem menor." };
      }
      body = converted;
      ext = "webp";
      contentType = "image/webp";
    } catch (err) {
      console.error("Image conversion to webp failed, uploading original:", err);
    }
  }

  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await admin.storage.from(BUCKET).upload(path, body, {
    cacheControl: "31536000",
    upsert: false,
    contentType,
  });

  if (error) {
    console.error("Image upload failed:", error.message);
    return { url: null, error: error.message };
  }

  const { data } = admin.storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}

// Mirrors someone's URL-paste cover image into our own Storage, instead of
// leaving it pointed at the original host. Two reasons an article's og:image
// silently fails to show up in WhatsApp/Slack/etc. link previews otherwise:
// the external host can rate-limit or hotlink-block a crawler's fetch, and —
// the one that actually bit a real published article — /api/og-image only
// ever resizes Storage-hosted images (see its own SSRF-reasoning comment),
// so an external cover skips that resize and openGraph.images still *claims*
// 1200x630 for whatever aspect ratio the original really is, which several
// crawlers (WhatsApp especially) are known to silently drop a card image for
// once the declared size doesn't match the real file.
// Only ever called from an authenticated article-save Server Action (admin/
// colunista/equipe), never from a public route — same trust boundary as the
// existing file-upload path above, so this doesn't add a new open-SSRF
// surface the way accepting an arbitrary `src` on a public API route would.
export async function uploadPublicImageFromUrl(url: string, folder: string): Promise<{ url: string | null; error: string | null }> {
  let response: Response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  } catch {
    return { url: null, error: null }; // unreachable/timed out — caller falls back to the original URL
  }
  if (!response.ok) return { url: null, error: null };
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/")) return { url: null, error: null };

  const inputBuffer = Buffer.from(await response.arrayBuffer());
  const admin = await createAdminClient();
  let quality = 82;
  let converted = await sharp(inputBuffer).webp({ quality }).toBuffer();
  while (converted.length > MAX_BYTES && quality > 35) {
    quality -= 15;
    converted = await sharp(inputBuffer).webp({ quality }).toBuffer();
  }
  if (converted.length > MAX_BYTES) {
    converted = await sharp(inputBuffer).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 60 }).toBuffer();
  }

  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
  const { error } = await admin.storage.from(BUCKET).upload(path, converted, {
    cacheControl: "31536000",
    upsert: false,
    contentType: "image/webp",
  });
  if (error) {
    console.error("Cover image mirroring failed:", error.message);
    return { url: null, error: null };
  }

  const { data } = admin.storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}

const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // a few minutes of voice at typical webm/opus bitrates

// Identifies the container from its actual bytes rather than trusting the
// client-declared File.type — a spoofed Content-Type (e.g. a real
// text/html payload sent as "audio/webm") would otherwise get stored and
// served from this bucket's public, trusted URL with that lying header,
// which browser MIME-sniffing could render as HTML on a direct visit.
function sniffAudioContentType(bytes: Buffer): string | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return "audio/webm"; // EBML/Matroska
  if (bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) return "audio/ogg"; // "OggS"
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x41 && bytes[10] === 0x56 && bytes[11] === 0x45) return "audio/wav"; // RIFF....WAVE
  if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) return "audio/mp4"; // ISO base media "ftyp"
  return null;
}

// Browser-recorded voice messages (MessagesClient's mic button) — no
// conversion, just uploaded as the browser's MediaRecorder produced them
// (webm/opus in Chrome/Edge, mp4/aac in Safari).
export async function uploadPublicAudio(
  file: FormDataEntryValue | null,
  folder: string
): Promise<{ url: string | null; error: string | null }> {
  if (!(file instanceof File) || file.size === 0) return { url: null, error: null };
  if (file.size > MAX_AUDIO_BYTES) return { url: null, error: "Áudio muito grande (máximo 10MB)." };

  const buffer = Buffer.from(await file.arrayBuffer());
  const detectedType = sniffAudioContentType(buffer);
  if (!detectedType) return { url: null, error: "Arquivo não reconhecido como áudio válido." };

  const admin = await createAdminClient();
  const extByType: Record<string, string> = { "audio/webm": "webm", "audio/ogg": "ogg", "audio/wav": "wav", "audio/mp4": "mp4" };
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extByType[detectedType]}`;

  const { error } = await admin.storage.from(BUCKET).upload(path, buffer, {
    cacheControl: "31536000",
    upsert: false,
    contentType: detectedType,
  });

  if (error) {
    console.error("Audio upload failed:", error.message);
    return { url: null, error: error.message };
  }

  const { data } = admin.storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}

// Document/markup types rejected outright for generic attachments: unlike a
// PDF or an office document, a .html/.xhtml/.svg/.xml file opened directly
// from this bucket's public URL renders as a document and executes any
// script it contains, in this site's own origin — a risk even though this
// endpoint is gated to logged-in staff (not anonymous visitors), since the
// resulting link could still be shared onward to someone else.
const BLOCKED_ATTACHMENT_TYPES = new Set(["text/html", "application/xhtml+xml", "image/svg+xml", "text/xml", "application/xml"]);

// Generic attachments (task cards: PDFs, docs, etc.) — no conversion, just
// the browser-declared type trusted as-is, same trust level as
// uploadPublicImage's incoming file.type, except for the markup types above.
export async function uploadPublicFile(
  file: FormDataEntryValue | null,
  folder: string,
  { maxBytes }: { maxBytes: number }
): Promise<{ url: string | null; error: string | null }> {
  if (!(file instanceof File) || file.size === 0) return { url: null, error: null };
  if (file.size > maxBytes) return { url: null, error: `Arquivo muito grande (máximo ${Math.round(maxBytes / (1024 * 1024))}MB).` };
  if (BLOCKED_ATTACHMENT_TYPES.has(file.type)) return { url: null, error: "Tipo de arquivo não permitido." };

  const admin = await createAdminClient();
  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await admin.storage.from(BUCKET).upload(path, buffer, {
    cacheControl: "31536000",
    upsert: false,
    contentType: file.type || undefined,
  });

  if (uploadError) {
    console.error("File upload failed:", uploadError.message);
    return { url: null, error: uploadError.message };
  }

  const { data: publicData } = admin.storage.from(BUCKET).getPublicUrl(path);
  return { url: publicData.publicUrl, error: null };
}
