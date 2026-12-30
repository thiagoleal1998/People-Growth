"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

// One markup for both layouts: on desktop the heading shows and the links are
// always visible; on phones the heading becomes a tap target that opens the
// list (styles live in Footer's <style> block).
export function FooterSection({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="ft-section">
      {/* h2, not h4 — a trailing footer heading can never cause a level
          skip at h2 (going into the footer is always either a same-level
          sibling or an increase of exactly one from whatever the main
          content's own last heading was), whereas h4 does skip a level on
          any page whose content never goes past h2 (bio pages, mostly). */}
      <h2 className="ft-heading" style={{ color: "white", fontWeight: 600, fontSize: "0.875rem", marginBottom: "1rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {title}
      </h2>
      <button type="button" className="ft-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {title}
        <ChevronDown size={16} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
      </button>
      <div className={open ? "ft-body ft-body-open" : "ft-body"}>{children}</div>
    </div>
  );
}
