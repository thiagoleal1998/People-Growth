"use client";

import { useRef, useState, useTransition } from "react";
import { Send } from "lucide-react";
import { ConfirmDeleteButton } from "@/components/admin/ui";
import { MarkdownEditor, type MarkdownEditorHandle } from "@/components/admin/MarkdownEditor";
import { renderMarkdownLite } from "@/lib/markdown-lite";
import { createAnnouncement, updateAnnouncement, deleteAnnouncement, type AnnouncementAudience } from "./actions";
import type { Announcement } from "@/types/database.types";

const AUDIENCE_OPTIONS: { value: AnnouncementAudience; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "c_level", label: "Só C-level" },
  { value: "equipe", label: "Colaboradores (equipe)" },
  { value: "colunista", label: "Autores (colunistas)" },
];

const AUDIENCE_LABELS: Record<AnnouncementAudience, string> = {
  all: "Todos",
  c_level: "C-level",
  equipe: "Colaboradores",
  colunista: "Autores",
};

const selectStyle = { padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--admin-border-strong)", fontSize: "0.875rem", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)" };

function formatDate(iso: string) {
  // timeZone pinned — see ArticlesTabs.tsx for why.
  return new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

function AnnouncementRow({ item, onSaved, onDeleted }: { item: Announcement; onSaved: (a: Announcement) => void; onDeleted: () => void }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [audience, setAudience] = useState<AnnouncementAudience>(item.audience);
  const editorRef = useRef<MarkdownEditorHandle>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!editing) {
    return (
      <div style={{ padding: "1.125rem 1.25rem", borderTop: "1px solid var(--admin-border)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: "0.9375rem", color: "var(--admin-text)" }}>{item.title}</div>
            <div style={{ fontSize: "0.75rem", color: "var(--admin-faint)", marginTop: "0.125rem" }}>
              {formatDate(item.created_at)} · {AUDIENCE_LABELS[item.audience]}
            </div>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
            <button type="button" onClick={() => setEditing(true)} style={{ padding: "0.375rem 0.75rem", borderRadius: "0.375rem", border: "1px solid var(--admin-border-strong)", backgroundColor: "var(--admin-surface-alt)", color: "var(--admin-text)", fontSize: "0.8125rem", fontWeight: 700, cursor: "pointer" }}>
              Editar
            </button>
            <ConfirmDeleteButton confirmText={`Excluir o comunicado "${item.title}"? Some para todo mundo, inclusive de quem já leu.`} onDelete={async () => { await deleteAnnouncement(item.id, item.title); onDeleted(); }} />
          </div>
        </div>
        <div
          style={{ fontSize: "0.875rem", color: "var(--admin-text-secondary)", marginTop: "0.625rem", lineHeight: 1.6 }}
          dangerouslySetInnerHTML={{ __html: renderMarkdownLite(item.body) }}
        />
      </div>
    );
  }

  return (
    <div style={{ padding: "1.125rem 1.25rem", borderTop: "1px solid var(--admin-border)" }}>
      <div style={{ display: "flex", gap: "0.625rem", marginBottom: "0.625rem", flexWrap: "wrap" }}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} style={{ flex: "1 1 220px", padding: "0.5rem 0.75rem", borderRadius: "0.375rem", border: "1px solid var(--admin-border-strong)", fontSize: "0.875rem", fontWeight: 700, backgroundColor: "var(--admin-surface)", color: "var(--admin-text)" }} />
        <select value={audience} onChange={(e) => setAudience(e.target.value as AnnouncementAudience)} style={selectStyle}>
          {AUDIENCE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
      <MarkdownEditor ref={editorRef} name="body-edit" defaultValue={item.body} minHeight={160} />
      {error && <div style={{ color: "#dc2626", fontSize: "0.8125rem", marginTop: "0.5rem" }}>{error}</div>}
      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.625rem" }}>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            setError(null);
            const body = editorRef.current?.getContent() ?? "";
            startTransition(async () => {
              try {
                await updateAnnouncement(item.id, title, body, audience);
                onSaved({ ...item, title: title.trim(), body: body.trim(), audience });
                setEditing(false);
              } catch (err) {
                setError(err instanceof Error ? err.message : "Erro ao salvar.");
              }
            });
          }}
          style={{ backgroundColor: "#315E9C", color: "white", padding: "0.4rem 0.875rem", borderRadius: "0.375rem", fontWeight: 700, fontSize: "0.8125rem", border: "none", cursor: pending ? "default" : "pointer", opacity: pending ? 0.6 : 1 }}
        >
          {pending ? "Salvando..." : "Salvar"}
        </button>
        <button type="button" onClick={() => { setEditing(false); setTitle(item.title); setAudience(item.audience); setError(null); }} style={{ backgroundColor: "var(--admin-surface-alt)", color: "var(--admin-text)", padding: "0.4rem 0.875rem", borderRadius: "0.375rem", fontWeight: 700, fontSize: "0.8125rem", border: "1px solid var(--admin-border-strong)", cursor: "pointer" }}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

export function AnnouncementsClient({ announcements }: { announcements: Announcement[] }) {
  const [items, setItems] = useState(announcements);
  const [title, setTitle] = useState("");
  const [audience, setAudience] = useState<AnnouncementAudience>("all");
  const editorRef = useRef<MarkdownEditorHandle>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function send() {
    setError(null);
    const body = editorRef.current?.getContent() ?? "";
    startTransition(async () => {
      try {
        const created = await createAnnouncement(title, body, audience);
        setItems((prev) => [created, ...prev]);
        setTitle("");
        setAudience("all");
        editorRef.current?.setContent("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao enviar.");
      }
    });
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(280px, 380px) 1fr", gap: "1.5rem", alignItems: "start" }} className="announcements-grid">
      <div style={{ backgroundColor: "var(--admin-surface)", borderRadius: "1rem", border: "1px solid var(--admin-border)", padding: "1.75rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "1.25rem" }}>Novo comunicado</h2>
        <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 700, color: "var(--admin-text-secondary)", marginBottom: "0.375rem" }}>Título</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Mudança no prazo de pauta" style={{ width: "100%", padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--admin-border-strong)", fontSize: "0.875rem", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)", marginBottom: "1rem" }} />
        <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 700, color: "var(--admin-text-secondary)", marginBottom: "0.375rem" }}>Público</label>
        <select value={audience} onChange={(e) => setAudience(e.target.value as AnnouncementAudience)} style={{ ...selectStyle, width: "100%", marginBottom: "1rem" }}>
          {AUDIENCE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 700, color: "var(--admin-text-secondary)", marginBottom: "0.375rem" }}>Mensagem</label>
        <div style={{ marginBottom: "1rem" }}>
          <MarkdownEditor ref={editorRef} name="body" defaultValue="" minHeight={160} />
        </div>
        {error && <div style={{ color: "#dc2626", fontSize: "0.8125rem", marginBottom: "0.75rem" }}>{error}</div>}
        <button
          type="button"
          disabled={pending || !title.trim()}
          onClick={send}
          style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: "#315E9C", color: "white", padding: "0.625rem 1.25rem", borderRadius: "0.625rem", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: pending || !title.trim() ? "default" : "pointer", opacity: pending || !title.trim() ? 0.6 : 1 }}
        >
          <Send size={15} /> {pending ? "Enviando..." : "Enviar comunicado"}
        </button>
      </div>

      <div style={{ backgroundColor: "var(--admin-surface)", borderRadius: "1rem", border: "1px solid var(--admin-border)", overflow: "hidden" }}>
        {items.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--admin-faint)", fontSize: "0.9rem" }}>Nenhum comunicado enviado ainda.</div>
        ) : (
          items.map((item) => (
            <AnnouncementRow
              key={item.id}
              item={item}
              onSaved={(updated) => setItems((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))}
              onDeleted={() => setItems((prev) => prev.filter((a) => a.id !== item.id))}
            />
          ))
        )}
      </div>

      <style>{`
        @media (max-width: 860px) {
          .announcements-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
