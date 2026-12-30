"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

/** Tap-to-enlarge for any container that renders markdown-lite HTML via
 * dangerouslySetInnerHTML (article body, ticket descriptions/comments,
 * institutional pages — anywhere renderMarkdownLite()'s own
 * `cursor:zoom-in` figures can appear). One hook call covers every image
 * inside the ref'd container, including across multiple separate
 * dangerouslySetInnerHTML blocks, since the click listener is delegated on
 * the shared ancestor rather than attached per-image.
 *
 * Call sites that live inside another click-to-close overlay (a modal
 * backdrop, say) are the reason the lightbox's own backdrop stops
 * propagation below — otherwise opening it could also fire the parent's
 * onClose.
 */
export function useImageLightbox<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);
  const [src, setSrc] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    function open(target: HTMLElement) {
      triggerRef.current = target;
      setSrc((target as HTMLImageElement).src);
    }
    function handleClick(e: MouseEvent) {
      const target = e.target as HTMLElement;
      if (target.tagName === "IMG" && target.closest("figure")) open(target);
    }
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if ((e.key === "Enter" || e.key === " ") && target.tagName === "IMG" && target.closest("figure")) {
        e.preventDefault();
        open(target);
      }
    }
    el.addEventListener("click", handleClick);
    el.addEventListener("keydown", handleKeyDown);
    return () => {
      el.removeEventListener("click", handleClick);
      el.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Moves focus into the dialog on open, restores it to whatever image was
  // activated on close — without this a keyboard user's focus silently
  // drops back to <body> and they lose their place in the article.
  useEffect(() => {
    if (src) {
      closeButtonRef.current?.focus();
    } else {
      triggerRef.current?.focus();
    }
  }, [src]);

  function close() {
    setSrc(null);
  }

  const lightbox = src ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Imagem ampliada"
      onClick={(e) => {
        e.stopPropagation();
        close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          close();
        }
        // Simple trap: only two focusable elements inside (close button,
        // image isn't focusable), so Tab/Shift+Tab just stays on the button.
        if (e.key === "Tab") {
          e.preventDefault();
          closeButtonRef.current?.focus();
        }
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        backgroundColor: "rgba(0,0,0,0.92)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem 1.25rem",
        cursor: "zoom-out",
      }}
    >
      <button
        ref={closeButtonRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          close();
        }}
        aria-label="Fechar"
        style={{
          position: "absolute",
          top: "1rem",
          right: "1rem",
          width: "2.75rem",
          height: "2.75rem",
          borderRadius: "50%",
          border: "none",
          backgroundColor: "rgba(255,255,255,0.12)",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
        }}
      >
        <X size={22} />
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: "100%", maxHeight: "100%", borderRadius: "0.5rem", objectFit: "contain", cursor: "default" }}
      />
    </div>
  ) : null;

  return { ref, lightbox };
}
