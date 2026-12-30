"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCw } from "lucide-react";
import { Badge, EmptyState } from "@/components/admin/ui";

export type SeoIntelligenceRun = {
  id: string;
  startedAt: string;
  finishedAt: string | null;
  status: "running" | "completed" | "failed";
  pagesChecked: number;
  issuesFound: number;
  errorMessage: string | null;
};

export type SeoIntelligenceIssue = {
  pageUrl: string;
  issueType: "broken_link" | "missing_canonical" | "missing_hreflang" | "missing_structured_data" | "invalid_json_ld";
  severity: "high" | "medium" | "low";
  description: string;
};

const ISSUE_TYPE_LABELS: Record<SeoIntelligenceIssue["issueType"], string> = {
  broken_link: "Link quebrado",
  missing_canonical: "Canonical ausente",
  missing_hreflang: "Hreflang ausente",
  missing_structured_data: "Dados estruturados ausentes",
  invalid_json_ld: "JSON-LD inválido",
};

const SEVERITY_TONE: Record<SeoIntelligenceIssue["severity"], "danger" | "warning" | "neutral"> = {
  high: "danger",
  medium: "warning",
  low: "neutral",
};

const SEVERITY_ORDER: Record<SeoIntelligenceIssue["severity"], number> = { high: 0, medium: 1, low: 2 };

export function SeoIntelligencePanel({ latestRun, issues }: { latestRun: SeoIntelligenceRun | null; issues: SeoIntelligenceIssue[] }) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runCheck() {
    setRunning(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/seo-intelligence/run", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error ?? "Falha ao rodar a verificação.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao rodar a verificação.");
    } finally {
      setRunning(false);
    }
  }

  const sortedIssues = [...issues].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);

  return (
    <div>
      <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginBottom: "1.375rem" }}>
        Varredura técnica do site público (a partir do sitemap) checando canonical, hreflang, dados
        estruturados e links quebrados — não mede tráfego, só saúde técnica de SEO.
      </p>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: "0.75rem", color: "var(--admin-faint)", marginBottom: "0.25rem" }}>Última varredura</div>
            <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--admin-text)" }}>
              {latestRun ? new Date(latestRun.startedAt).toLocaleString("pt-BR") : "Nunca executada"}
            </div>
          </div>
          {latestRun && (
            <>
              <div>
                <div style={{ fontSize: "0.75rem", color: "var(--admin-faint)", marginBottom: "0.25rem" }}>Status</div>
                <Badge tone={latestRun.status === "completed" ? "success" : latestRun.status === "failed" ? "danger" : "neutral"}>
                  {latestRun.status === "completed" ? "Concluída" : latestRun.status === "failed" ? "Falhou" : "Em andamento"}
                </Badge>
              </div>
              <div>
                <div style={{ fontSize: "0.75rem", color: "var(--admin-faint)", marginBottom: "0.25rem" }}>Páginas verificadas</div>
                <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--admin-text)" }}>{latestRun.pagesChecked}</div>
              </div>
              <div>
                <div style={{ fontSize: "0.75rem", color: "var(--admin-faint)", marginBottom: "0.25rem" }}>Problemas encontrados</div>
                <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--admin-text)" }}>{latestRun.issuesFound}</div>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={runCheck}
          disabled={running}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.625rem 1.125rem",
            borderRadius: "0.625rem",
            border: "none",
            backgroundColor: "#315E9C",
            color: "white",
            fontWeight: 700,
            fontSize: "0.8125rem",
            cursor: running ? "default" : "pointer",
            opacity: running ? 0.7 : 1,
            whiteSpace: "nowrap",
          }}
        >
          {running ? <Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} /> : <RefreshCw size={15} />}
          {running ? "Verificando..." : "Rodar verificação agora"}
        </button>
      </div>

      {error && <p style={{ color: "#dc2626", fontSize: "0.8125rem", marginBottom: "1.25rem" }}>{error}</p>}

      {latestRun?.status === "failed" && latestRun.errorMessage && (
        <p style={{ color: "#dc2626", fontSize: "0.8125rem", marginBottom: "1.25rem" }}>
          A última varredura falhou: {latestRun.errorMessage}
        </p>
      )}

      {!latestRun ? (
        <EmptyState text="Nenhuma varredura rodou ainda. Clique em “Rodar verificação agora” para a primeira." />
      ) : sortedIssues.length === 0 ? (
        <EmptyState text="Nenhum problema encontrado na última varredura." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
          {sortedIssues.map((issue, i) => (
            <div
              key={`${issue.pageUrl}-${issue.issueType}-${i}`}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "0.75rem",
                padding: "0.75rem 0.875rem",
                borderRadius: "0.625rem",
                backgroundColor: "var(--admin-surface-alt)",
                border: "1px solid var(--admin-border)",
                minWidth: 0,
              }}
            >
              <Badge tone={SEVERITY_TONE[issue.severity]}>{ISSUE_TYPE_LABELS[issue.issueType]}</Badge>
              <div style={{ minWidth: 0, flex: 1 }}>
                <a
                  href={issue.pageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--admin-text)", textDecoration: "none", wordBreak: "break-all" }}
                >
                  {issue.pageUrl}
                </a>
                <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginTop: "0.25rem" }}>{issue.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
