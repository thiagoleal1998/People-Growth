"use client";

import { useState } from "react";
import Link from "next/link";
import { AtasClient } from "./atas/AtasClient";
import { EstrategiaClient } from "./estrategia/EstrategiaClient";
import type { InternalDocument } from "@/types/database.types";

const tabs = [
  { id: "atas", label: "Atas" },
  { id: "estrategia", label: "Estratégia" },
] as const;

type TabId = (typeof tabs)[number]["id"];

const pillStyle = { padding: "0.5rem 1rem", borderRadius: "0.5rem", fontWeight: 700, fontSize: "0.8125rem" } as const;

const linkPills = [
  { label: "Relatórios", href: "/admin/documentos/relatorios" },
  { label: "Financeiro", href: "/admin/documentos/financeiro" },
  { label: "Drive", href: "/admin/documentos/drive" },
];

export function DocumentosTabs({
  atas,
  estrategiaDocs,
  people,
  initialTab = "atas",
}: {
  atas: InternalDocument[];
  estrategiaDocs: InternalDocument[];
  people: { id: string; name: string }[];
  initialTab?: TabId;
}) {
  const [active, setActive] = useState<TabId>(initialTab);

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.25rem", borderBottom: "1px solid var(--admin-border)", paddingBottom: "1rem" }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            style={{
              ...pillStyle,
              border: `1px solid ${active === tab.id ? "#315E9C" : "var(--admin-border-strong)"}`,
              backgroundColor: active === tab.id ? "rgba(49, 94, 156,0.1)" : "var(--admin-surface)",
              color: active === tab.id ? "#315E9C" : "var(--admin-text-secondary)",
              cursor: "pointer",
            }}
          >
            {tab.label}
          </button>
        ))}
        {linkPills.map((pill) => (
          <Link
            key={pill.href}
            href={pill.href}
            style={{
              ...pillStyle,
              border: "1px solid var(--admin-border-strong)",
              backgroundColor: "var(--admin-surface)",
              color: "var(--admin-text-secondary)",
              textDecoration: "none",
              display: "inline-block",
            }}
          >
            {pill.label}
          </Link>
        ))}
      </div>

      {active === "atas" ? <AtasClient atas={atas} people={people} /> : <EstrategiaClient docs={estrategiaDocs} />}
    </div>
  );
}
