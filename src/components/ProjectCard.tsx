import { ChevronRight } from "lucide-react";
import { renderChatText } from "@/lib/markdown-lite";

// Shared by the public /sobre/[slug] page and the admin/colunista portfolio
// editor's live preview, so the preview is always the exact same markup the
// public site renders — same reasoning as ArticlePreviewFrame for articles.
export function ProjectCard({
  project,
  locale = "pt",
}: {
  project: { title: string; description?: string | null; cover_image?: string | null; link_url?: string | null };
  locale?: string;
}) {
  const card = (
    <div style={{ backgroundColor: "var(--site-bg)", borderRadius: "1rem", border: "1px solid var(--site-border)", overflow: "hidden", height: "100%", display: "flex", flexDirection: "column" }}>
      {project.cover_image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.cover_image} alt={project.title} style={{ width: "100%", aspectRatio: "16/9", objectFit: "cover", display: "block" }} />
      )}
      <div style={{ padding: "1.25rem", flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 800, fontSize: "1rem", color: "var(--site-text)", marginBottom: project.description ? "0.5rem" : 0, overflowWrap: "anywhere" }}>
          {project.title || "Título do projeto"}
        </div>
        {project.description && (
          <p
            style={{ color: "var(--site-text-secondary)", fontSize: "0.875rem", lineHeight: 1.6, margin: 0, overflowWrap: "anywhere" }}
            dangerouslySetInnerHTML={{ __html: renderChatText(project.description) }}
          />
        )}
        {project.link_url && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem", marginTop: "0.875rem", color: "#315E9C", fontWeight: 700, fontSize: "0.8125rem" }}>
            {locale === "en" ? "View full project" : "Ver projeto completo"} <ChevronRight size={14} />
          </span>
        )}
      </div>
    </div>
  );

  return project.link_url ? (
    <a href={project.link_url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", minWidth: 0, display: "block" }}>
      {card}
    </a>
  ) : (
    <div style={{ minWidth: 0 }}>{card}</div>
  );
}
