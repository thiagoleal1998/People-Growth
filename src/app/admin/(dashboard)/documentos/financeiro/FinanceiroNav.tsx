import Link from "next/link";

export type FinanceiroSection = "dashboard" | "lancamentos" | "clientes" | "projecao" | "parametros";

const SECTIONS: { id: FinanceiroSection; label: string; href: string }[] = [
  { id: "dashboard", label: "Visão geral", href: "/admin/documentos/financeiro" },
  { id: "lancamentos", label: "Lançamentos", href: "/admin/documentos/financeiro/lancamentos" },
  { id: "clientes", label: "Clientes", href: "/admin/documentos/financeiro/clientes" },
  { id: "projecao", label: "Projeção", href: "/admin/documentos/financeiro/projecao" },
  { id: "parametros", label: "Parâmetros", href: "/admin/documentos/financeiro/parametros" },
];

// Second-level pill bar, below DocumentosNav's own — replaces the old
// "Financeiro" sidebar group's 5 children now that Financeiro lives inside
// Documentos instead of its own top-level sidebar entry.
export function FinanceiroNav({ active }: { active: FinanceiroSection }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.5rem" }}>
      {SECTIONS.map((section) => (
        <Link
          key={section.id}
          href={section.href}
          style={{
            padding: "0.4375rem 0.875rem",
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
