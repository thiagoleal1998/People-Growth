"use client";

import { useRef, useState, useTransition } from "react";
import { Plus, Loader2, Bold, Italic, List, ListOrdered, ChevronUp, ChevronDown } from "lucide-react";
import { Field, Input, ConfirmDeleteButton, fieldControlStyle } from "./ui";
import { ProjectCard } from "@/components/ProjectCard";
import { driveThumbnailUrl } from "@/lib/google-drive";
import { htmlToMarkdownLite } from "@/lib/markdown-lite";
import type { ColumnistProject } from "@/types/database.types";

// Shared by the admin colunista editor and the colunista's own "Meu perfil"
// — each side wires it to its own server actions (two separate files per
// CLAUDE.md's "admin/colunista forms kept in sync by hand" rule), but the
// list UI itself is identical either way.
export function ColumnistProjectsEditor({
  columnistId,
  projects,
  upsertAction,
  deleteAction,
  reorderAction,
}: {
  columnistId: string;
  projects: ColumnistProject[];
  upsertAction: (id: string | null, columnistId: string, formData: FormData) => Promise<ColumnistProject>;
  deleteAction: (id: string) => Promise<void>;
  reorderAction: (columnistId: string, orderedIds: string[]) => Promise<void>;
}) {
  const [items, setItems] = useState(projects);
  const [adding, setAdding] = useState(false);

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    reorderAction(columnistId, next.map((p) => p.id)).catch(() => {
      // Best-effort — a failed reorder just leaves the old order in the DB;
      // the next successful save/reorder re-syncs it, no need to roll back
      // the optimistic UI update for a single dropped request.
    });
  }

  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "1.25rem" }}>
        {items.map((project, index) => (
          <div key={project.id} style={{ display: "flex", gap: "0.625rem", alignItems: "flex-start" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", marginTop: "0.125rem" }}>
              <button type="button" disabled={index === 0} onClick={() => move(index, -1)} title="Mover para cima" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "1.75rem", height: "1.75rem", borderRadius: "0.375rem", border: "1px solid var(--admin-border-strong)", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)", cursor: index === 0 ? "default" : "pointer", opacity: index === 0 ? 0.4 : 1 }}>
                <ChevronUp size={14} />
              </button>
              <button type="button" disabled={index === items.length - 1} onClick={() => move(index, 1)} title="Mover para baixo" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "1.75rem", height: "1.75rem", borderRadius: "0.375rem", border: "1px solid var(--admin-border-strong)", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)", cursor: index === items.length - 1 ? "default" : "pointer", opacity: index === items.length - 1 ? 0.4 : 1 }}>
                <ChevronDown size={14} />
              </button>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <ProjectRow
                project={project}
                columnistId={columnistId}
                upsertAction={upsertAction}
                deleteAction={deleteAction}
                onSaved={(updated) => setItems((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))}
                onDeleted={() => setItems((prev) => prev.filter((p) => p.id !== project.id))}
              />
            </div>
          </div>
        ))}
        {items.length === 0 && !adding && (
          <div style={{ color: "var(--admin-faint)", fontSize: "0.875rem" }}>Nenhum projeto adicionado ainda.</div>
        )}
      </div>

      {adding ? (
        <ProjectRow
          columnistId={columnistId}
          upsertAction={upsertAction}
          deleteAction={deleteAction}
          onSaved={(created) => {
            setItems((prev) => [...prev, created]);
            setAdding(false);
          }}
          onDeleted={() => setAdding(false)}
          onCancelNew={() => setAdding(false)}
        />
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 1rem", borderRadius: "0.5rem", border: "1px dashed var(--admin-border-strong)", backgroundColor: "transparent", color: "var(--admin-muted)", fontSize: "0.8125rem", fontWeight: 700, cursor: "pointer" }}
        >
          <Plus size={15} /> Adicionar projeto
        </button>
      )}
    </div>
  );
}

function ProjectRow({
  project,
  columnistId,
  upsertAction,
  deleteAction,
  onSaved,
  onDeleted,
  onCancelNew,
}: {
  project?: ColumnistProject;
  columnistId: string;
  upsertAction: (id: string | null, columnistId: string, formData: FormData) => Promise<ColumnistProject>;
  deleteAction: (id: string) => Promise<void>;
  onSaved: (project: ColumnistProject) => void;
  onDeleted: () => void;
  onCancelNew?: () => void;
}) {
  const [title, setTitle] = useState(project?.title ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [linkUrl, setLinkUrl] = useState(project?.link_url ?? "");
  const [siteUrl, setSiteUrl] = useState(project?.site_url ?? "");
  const [coverImage, setCoverImage] = useState(project?.cover_image ?? "");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [isPublic, setIsPublic] = useState(project?.is_public ?? true);
  const [isFeatured, setIsFeatured] = useState(project?.is_featured ?? false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  // A minimal bold/italic/list toggle on the raw textarea selection — the
  // full MarkdownEditor (images, headings, quotes) is for article bodies;
  // this is a short card blurb, rendered with renderChatText's same small,
  // escaped dialect (see ProjectCard), so only these markers matter.
  function wrapSelection(marker: string) {
    const el = descriptionRef.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end } = el;
    const selected = description.slice(start, end) || "texto";
    const next = description.slice(0, start) + marker + selected + marker + description.slice(end);
    setDescription(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + marker.length, start + marker.length + selected.length);
    });
  }

  function applyListPrefix(ordered: boolean) {
    const el = descriptionRef.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end } = el;
    const lineStart = description.lastIndexOf("\n", start - 1) + 1;
    const nextBreak = description.indexOf("\n", end);
    const lineEnd = nextBreak === -1 ? description.length : nextBreak;
    const prefixed = description
      .slice(lineStart, lineEnd)
      .split("\n")
      .map((line, i) => {
        const bare = line.replace(/^(-|\d+\.)\s+/, "");
        if (!bare.trim()) return line;
        return `${ordered ? `${i + 1}. ` : "- "}${bare}`;
      })
      .join("\n");
    const next = description.slice(0, lineStart) + prefixed + description.slice(lineEnd);
    setDescription(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(lineStart, lineStart + prefixed.length);
    });
  }

  // Pasting from Word/Docs/Notion/etc carries the bold/italic/list
  // formatting as real HTML on the clipboard (text/html), alongside the
  // flattened plain-text copy the browser would otherwise insert — convert
  // that HTML into this field's own markdown-lite-style syntax instead of
  // losing the formatting. Falls through to the browser's normal plain-text
  // paste when the clipboard has no HTML (e.g. copied from a terminal).
  function handlePaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const html = e.clipboardData.getData("text/html");
    if (!html) return;
    e.preventDefault();
    const converted = htmlToMarkdownLite(html);
    const el = descriptionRef.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end } = el;
    const next = description.slice(0, start) + converted + description.slice(end);
    setDescription(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + converted.length, start + converted.length);
    });
  }

  // A link to a Google Drive/Dropbox "view" page, or any page that isn't the
  // raw image bytes, renders as a broken image here — <img src> needs a
  // direct file URL. Uploading converts/hosts it on our own storage instead,
  // same as the columnist's own profile photo.
  function handleFilePicked(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setCoverFile(file);
    setCoverPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  }

  function save() {
    setError(null);
    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.set("title", title);
        formData.set("description", description);
        formData.set("link_url", linkUrl);
        formData.set("site_url", siteUrl);
        formData.set("cover_image", coverImage);
        if (coverFile) formData.set("cover_image_file", coverFile);
        formData.set("is_public", String(isPublic));
        formData.set("is_featured", String(isFeatured));
        const saved = await upsertAction(project?.id ?? null, columnistId, formData);
        onSaved(saved);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao salvar o projeto.");
      }
    });
  }

  return (
    <div style={{ padding: "1.125rem", borderRadius: "0.75rem", border: "1px solid var(--admin-border)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(200px, 100%), 1fr))", gap: "0.875rem", marginBottom: "0.875rem" }}>
        <Field label="Título">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nome do projeto" />
        </Field>
        <Field label="Link para ver o projeto (opcional)" hint="Ex: um case, PDF ou vídeo de apresentação.">
          <Input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://..." />
        </Field>
        <Field label="Site do projeto (opcional)" hint="O site/produto em si, se existir.">
          <Input value={siteUrl} onChange={(e) => setSiteUrl(e.target.value)} placeholder="https://..." />
        </Field>
      </div>
      <Field label="Descrição curta" hint="Aparece abaixo do título na página pública.">
        <div style={{ display: "flex", gap: "0.25rem", marginBottom: "0.375rem" }}>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => wrapSelection("**")} title="Negrito" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "1.75rem", height: "1.75rem", borderRadius: "0.375rem", border: "1px solid var(--admin-border-strong)", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)", cursor: "pointer" }}>
            <Bold size={13} />
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => wrapSelection("_")} title="Itálico" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "1.75rem", height: "1.75rem", borderRadius: "0.375rem", border: "1px solid var(--admin-border-strong)", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)", cursor: "pointer" }}>
            <Italic size={13} />
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => applyListPrefix(false)} title="Lista com marcadores" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "1.75rem", height: "1.75rem", borderRadius: "0.375rem", border: "1px solid var(--admin-border-strong)", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)", cursor: "pointer" }}>
            <List size={13} />
          </button>
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => applyListPrefix(true)} title="Lista numerada" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "1.75rem", height: "1.75rem", borderRadius: "0.375rem", border: "1px solid var(--admin-border-strong)", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)", cursor: "pointer" }}>
            <ListOrdered size={13} />
          </button>
        </div>
        <textarea ref={descriptionRef} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} onPaste={handlePaste} style={{ ...fieldControlStyle, resize: "vertical" }} />
      </Field>
      <Field label="Imagem de capa" hint="Envie um arquivo (recomendado) ou cole um link. Um link de visualização do Google Drive também funciona — usamos a prévia que o próprio Drive gera (inclusive para PDF, a primeira página), desde que o compartilhamento esteja como &quot;Qualquer pessoa com o link&quot;.">
        <input className="admin-file-input" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleFilePicked} />
        {coverFile && (
          <div style={{ fontSize: "0.75rem", color: "var(--admin-faint)", marginTop: "0.25rem" }}>Selecionado: {coverFile.name}</div>
        )}
        <div style={{ marginTop: "0.5rem" }}>
          <Input value={coverImage} onChange={(e) => { setCoverImage(e.target.value); setCoverFile(null); setCoverPreview(null); }} placeholder="ou cole um link direto (https://.../imagem.jpg)" />
        </div>
      </Field>

      <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8125rem", fontWeight: 700, color: "var(--admin-text)", marginTop: "0.875rem", cursor: "pointer" }}>
        <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
        Público (aparece na página pública)
      </label>
      {!isPublic && (
        <div style={{ color: "var(--admin-faint)", fontSize: "0.75rem", marginTop: "0.25rem" }}>
          Projeto privado: fica salvo aqui, mas não aparece em /sobre/{"{slug}"}.
        </div>
      )}

      <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.8125rem", fontWeight: 700, color: "var(--admin-text)", marginTop: "0.5rem", cursor: "pointer" }}>
        <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
        Destacar este projeto
      </label>
      <div style={{ color: "var(--admin-faint)", fontSize: "0.75rem", marginTop: "0.25rem" }}>
        Aparece em um card maior no topo da lista pública. Marcar aqui desmarca o destaque de qualquer outro projeto deste colunista.
      </div>

      <div style={{ marginTop: "1rem" }}>
        <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--admin-faint)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.5rem" }}>
          Pré-visualização
        </div>
        <div style={{ maxWidth: isFeatured ? "100%" : "320px" }}>
          <ProjectCard project={{ title, description, cover_image: coverPreview ?? (coverImage ? (driveThumbnailUrl(coverImage) ?? coverImage) : coverImage), link_url: linkUrl, site_url: siteUrl }} featured={isFeatured} />
        </div>
      </div>

      {error && <div style={{ color: "#dc2626", fontSize: "0.8125rem", marginTop: "0.5rem" }}>{error}</div>}
      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.875rem" }}>
        <button
          type="button"
          disabled={pending || !title.trim()}
          onClick={save}
          style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", backgroundColor: "#315E9C", color: "white", padding: "0.4rem 0.875rem", borderRadius: "0.375rem", fontWeight: 700, fontSize: "0.8125rem", border: "none", cursor: pending || !title.trim() ? "default" : "pointer", opacity: pending || !title.trim() ? 0.6 : 1 }}
        >
          {pending && <Loader2 size={14} className="admin-spin" />}
          {pending ? "Salvando..." : "Salvar"}
        </button>
        {project ? (
          <ConfirmDeleteButton confirmText={`Excluir o projeto "${project.title}"?`} onDelete={async () => { await deleteAction(project.id); onDeleted(); }} />
        ) : (
          onCancelNew && (
            <button type="button" onClick={onCancelNew} style={{ backgroundColor: "var(--admin-surface-alt)", color: "var(--admin-text)", padding: "0.4rem 0.875rem", borderRadius: "0.375rem", fontWeight: 700, fontSize: "0.8125rem", border: "1px solid var(--admin-border-strong)", cursor: "pointer" }}>
              Cancelar
            </button>
          )
        )}
      </div>
    </div>
  );
}
