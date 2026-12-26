import Link from "next/link";

export type DocumentosSection = "atas" | "estrategia" | "relatorios" | "financeiro" | "drive";

const SECTIONS: { id: DocumentosSection; label: string; href: string }[] = [
  { id: "atas", label: "Atas", href: "/admin/documentos" },
  { id: "estrategia", label: "Estratégia", href: "/admin/documentos?tab=estrategia" },
  { id: "relatorios", label: "Relatórios", href: "/admin/documentos/relatorios" },
  { id: "financeiro", label: "Financeiro", href: "/admin/documentos/financeiro" },
  { id: "drive", label: "Drive", href: "/admin/documentos/drive" },
];

// Shared top-level pill bar for every page under /admin/documentos other
// than the root page itself (which has its own version in DocumentosTabs.tsx
// — Atas/Estratégia are plain client-state buttons there instead of links,
// since they swap content in place without leaving the page).
export function DocumentosNav({ active }: { active: DocumentosSection }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.25rem", borderBottom: "1px solid var(--admin-border)", paddingBottom: "1rem" }}>
      {SECTIONS.map((section) => (
        <Link
          key={section.id}
          href={section.href}
          style={{
            padding: "0.5rem 1rem",
            borderRadius: "0.5rem",
            fontWeight: 700,
            fontSize: "0.8125rem",
            border: `1px solid ${active === section.id ? "#315E9C" : "var(--admin-border-strong)"}`,
            backgroundColor: active === section.id ? "rgba(49, 94, 156,0.1)" : "var(--admin-surface)",
            color: active === section.id ? "#315E9C" : "var(--admin-text-secondary)",
            textDecoration: "none",
            display: "inline-block",
          }}
        >
          {section.label}
        </Link>
      ))}
    </div>
  );
}
