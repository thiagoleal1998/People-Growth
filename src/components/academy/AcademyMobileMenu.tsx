"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { Menu, X, ArrowUpRight } from "lucide-react";

// Painel de navegação mobile do AcademyHeader — extraído em componente
// "use client" porque o header em si é um Server Component (getTranslations),
// e um onClick não pode viver direto nele (ver CLAUDE.md, RSC crash rule).
export function AcademyMobileMenu({
  catalogLabel,
  myCoursesLabel,
  businessLabel,
  backToSiteLabel,
}: {
  catalogLabel: string;
  myCoursesLabel: string;
  businessLabel: string;
  backToSiteLabel: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="academy-mobile-toggle">
      <button
        onClick={() => setOpen(!open)}
        aria-label="Menu"
        aria-expanded={open}
        style={{ color: "white", background: "none", border: "none", cursor: "pointer", padding: "0.5rem", display: "flex" }}
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            backgroundColor: "#0d1b2a",
            borderTop: "1px solid rgba(255,255,255,0.08)",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            padding: "0.5rem 1.5rem 1.25rem",
          }}
        >
          {(
            [
              ["/academy/cursos", catalogLabel],
              ["/academy/meus-cursos", myCoursesLabel],
              ["/academy/empresas", businessLabel],
            ] as const
          ).map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              style={{
                display: "block",
                padding: "0.75rem 0",
                color: "rgba(255,255,255,0.85)",
                fontSize: "1rem",
                fontWeight: 600,
                textDecoration: "none",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              {label}
            </Link>
          ))}
          <Link
            href="/"
            onClick={() => setOpen(false)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.4rem",
              color: "#0d1b2a",
              backgroundColor: "#C89A4A",
              fontWeight: 700,
              fontSize: "0.8125rem",
              textDecoration: "none",
              padding: "0.5rem 0.9rem",
              borderRadius: "999px",
              marginTop: "1rem",
            }}
          >
            {backToSiteLabel} <ArrowUpRight size={14} />
          </Link>
        </div>
      )}
    </div>
  );
}
