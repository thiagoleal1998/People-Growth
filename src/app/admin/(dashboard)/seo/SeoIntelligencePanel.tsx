"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RefreshCw, FileText } from "lucide-react";
import { Badge, EmptyState } from "@/components/admin/ui";
import { SEO_ISSUE_TYPE_LABELS, SEO_SEVERITY_ORDER, type SeoIssueType, type SeoIssueSeverity } from "@/lib/seo-intelligence-types";
import { SeoReportWordPreview } from "./SeoReportWordPreview";

export type SeoIntelligenceRun = {
  id: string;
  startedAt: string;
  finishedAt: string | null;
  status: "running" | "completed" | "failed";
  triggerType: "manual" | "scheduled";
  pagesChecked: number;
  issuesFound: number;
  errorMessage: string | null;
};

export type SeoIntelligenceIssue = {
  pageUrl: string;
  issueType: SeoIssueType;
  severity: SeoIssueSeverity;
  description: string;
};

const SEVERITY_TONE: Record<SeoIntelligenceIssue["severity"], "danger" | "warning" | "neutral"> = {
  high: "danger",
  medium: "warning",
  low: "neutral",
};

function RunStatusBadge({ status }: { status: SeoIntelligenceRun["status"] }) {
  return (
    <Badge tone={status === "completed" ? "success" : status === "failed" ? "danger" : "neutral"}>
      {status === "completed" ? "Concluída" : status === "failed" ? "Falhou" : "Em andamento"}
    </Badge>
  );
}

export function SeoIntelligencePanel({
  recentRuns,
  issuesByRun,
}: {
  recentRuns: SeoIntelligenceRun[];
  issuesByRun: Record<string, SeoIntelligenceIssue[]>;
}) {
  const router = useRouter();
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRunId, setSelectedRunId] = useState<string | null>(recentRuns[0]?.id ?? null);
  const [wordPreviewOpen, setWordPreviewOpen] = useState(false);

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

  const latestRun = recentRuns[0] ?? null;
  const selectedRun = recentRuns.find((r) => r.id === selectedRunId) ?? latestRun;
  const selectedIssues = selectedRun ? (issuesByRun[selectedRun.id] ?? []) : [];
  const sortedIssues = [...selectedIssues].sort((a, b) => SEO_SEVERITY_ORDER[a.severity] - SEO_SEVERITY_ORDER[b.severity]);

  return (
    <div>
      <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginBottom: "1.375rem" }}>
        Varredura técnica do site público (a partir do sitemap) checando canonical, hreflang, dados
        estruturados, links quebrados, contraste de cores, hierarquia de headings e Core Web Vitals
        da home (PageSpeed Insights) — roda sob demanda ou automaticamente toda segunda-feira (que
        também compara posição/CTR no Search Console). Não mede tráfego, só saúde técnica de SEO.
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
                <RunStatusBadge status={latestRun.status} />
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

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          {selectedRun && (
            <button
              type="button"
              onClick={() => setWordPreviewOpen(true)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.625rem 1.125rem",
                borderRadius: "0.625rem",
                border: "1px solid var(--admin-border-strong)",
                backgroundColor: "var(--admin-surface)",
                color: "var(--admin-text)",
                fontWeight: 700,
                fontSize: "0.8125rem",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              <FileText size={15} /> Pré-visualizar e baixar (Word)
            </button>
          )}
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
      </div>

      {wordPreviewOpen && selectedRun && <SeoReportWordPreview runId={selectedRun.id} onClose={() => setWordPreviewOpen(false)} />}

      {error && <p style={{ color: "#dc2626", fontSize: "0.8125rem", marginBottom: "1.25rem" }}>{error}</p>}

      {latestRun?.status === "failed" && latestRun.errorMessage && (
        <p style={{ color: "#dc2626", fontSize: "0.8125rem", marginBottom: "1.25rem" }}>
          A última varredura falhou: {latestRun.errorMessage}
        </p>
      )}

      {recentRuns.length === 0 ? (
        <EmptyState text="Nenhuma varredura rodou ainda. Clique em “Rodar verificação agora” para a primeira." />
      ) : (
        <>
          {recentRuns.length > 1 && (
            <div style={{ marginBottom: "1.25rem" }}>
              <div style={{ fontSize: "0.75rem", color: "var(--admin-faint)", marginBottom: "0.5rem" }}>Histórico de execuções</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
                {recentRuns.map((run) => (
                  <button
                    key={run.id}
                    type="button"
                    onClick={() => setSelectedRunId(run.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      padding: "0.5rem 0.75rem",
                      borderRadius: "0.5rem",
                      border: `1px solid ${selectedRun?.id === run.id ? "#315E9C" : "var(--admin-border)"}`,
                      backgroundColor: selectedRun?.id === run.id ? "rgba(49, 94, 156,0.08)" : "transparent",
                      cursor: "pointer",
                      textAlign: "left",
                      fontSize: "0.8125rem",
                      color: "var(--admin-text)",
                    }}
                  >
                    <span style={{ minWidth: "11rem" }}>{new Date(run.startedAt).toLocaleString("pt-BR")}</span>
                    <Badge tone="neutral">{run.triggerType === "scheduled" ? "Agendada" : "Manual"}</Badge>
                    <RunStatusBadge status={run.status} />
                    <span style={{ color: "var(--admin-muted)" }}>{run.pagesChecked} páginas</span>
                    <span style={{ color: "var(--admin-muted)" }}>{run.issuesFound} problema(s)</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {sortedIssues.length === 0 ? (
            <EmptyState text="Nenhum problema encontrado nessa varredura." />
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
                  <Badge tone={SEVERITY_TONE[issue.severity]}>{SEO_ISSUE_TYPE_LABELS[issue.issueType]}</Badge>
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
        </>
      )}
    </div>
  );
}
