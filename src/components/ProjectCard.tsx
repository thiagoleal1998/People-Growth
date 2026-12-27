import { ChevronRight, Star } from "lucide-react";
import { renderChatText } from "@/lib/markdown-lite";

// Shared by the public /sobre/[slug] page and the admin/colunista portfolio
// editor's live preview, so the preview is always the exact same markup the
// public site renders — same reasoning as ArticlePreviewFrame for articles.
export function ProjectCard({
  project,
  locale = "pt",
  featured = false,
}: {
  project: { title: string; description?: string | null; cover_image?: string | null; link_url?: string | null };
  locale?: string;
  // Spans the full grid row and gets a small badge — callers sort the
  // featured project first so it reads as a hero slot above the rest.
  featured?: boolean;
}) {
  const card = (
    <div style={{ backgroundColor: "var(--site-bg)", borderRadius: "1rem", border: featured ? "1px solid #315E9C" : "1px solid var(--site-border)", overflow: "hidden", height: "100%", display: "flex", flexDirection: featured ? "row" : "column" }}>
      {project.cover_image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.cover_image} alt={project.title} style={featured ? { width: "45%", flexShrink: 0, objectFit: "cover", display: "block" } : { width: "100%", aspectRatio: "16/9", objectFit: "cover", display: "block" }} />
      )}
      <div style={{ padding: "1.25rem", flex: 1, minWidth: 0 }}>
        {featured && (
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem", marginBottom: "0.5rem", color: "#315E9C", fontWeight: 700, fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.04em" }}>
            <Star size={12} fill="#315E9C" /> {locale === "en" ? "Featured" : "Em destaque"}
          </span>
        )}
        <div style={{ fontWeight: 800, fontSize: featured ? "1.25rem" : "1rem", color: "var(--site-text)", marginBottom: project.description ? "0.5rem" : 0, overflowWrap: "anywhere" }}>
          {project.title || "Título do projeto"}
        </div>
        {project.description && (
          <p
            style={{ color: "var(--site-text-secondary)", fontSize: "0.875rem", lineHeight: 1.6, margin: 0, overflowWrap: "anywhere" }}
            dangerouslySetInnerHTML={{ __html: renderChatText(project.description, { lists: true }) }}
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
    <a href={project.link_url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", minWidth: 0, display: "block", gridColumn: featured ? "1 / -1" : undefined }}>
      {card}
    </a>
  ) : (
    <div style={{ minWidth: 0, gridColumn: featured ? "1 / -1" : undefined }}>{card}</div>
  );
}
