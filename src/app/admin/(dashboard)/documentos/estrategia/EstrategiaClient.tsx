"use client";

import { useRef, useState, useTransition } from "react";
import { Save } from "lucide-react";
import { ConfirmDeleteButton } from "@/components/admin/ui";
import { MarkdownEditor, type MarkdownEditorHandle } from "@/components/admin/MarkdownEditor";
import { renderMarkdownLite } from "@/lib/markdown-lite";
import { createEstrategiaDoc, updateEstrategiaDoc, deleteEstrategiaDoc } from "./actions";
import type { InternalDocument } from "@/types/database.types";

const inputStyle = { width: "100%", padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--admin-border-strong)", fontSize: "0.875rem", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)" };

function EstrategiaRow({ item, onSaved, onDeleted }: { item: InternalDocument; onSaved: (d: InternalDocument) => void; onDeleted: () => void }) {
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState(item.title);
  const editorRef = useRef<MarkdownEditorHandle>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!editing) {
    return (
      <div style={{ borderTop: "1px solid var(--admin-border)" }}>
        <div style={{ padding: "1.125rem 1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
          <button type="button" onClick={() => setExpanded((e) => !e)} style={{ background: "none", border: "none", cursor: "pointer", textAlign: "left", fontWeight: 800, fontSize: "0.9375rem", color: "var(--admin-text)", flex: 1, minWidth: 0 }}>
            {item.title}
          </button>
          <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
            <button type="button" onClick={() => setEditing(true)} style={{ padding: "0.375rem 0.75rem", borderRadius: "0.375rem", border: "1px solid var(--admin-border-strong)", backgroundColor: "var(--admin-surface-alt)", color: "var(--admin-text)", fontSize: "0.8125rem", fontWeight: 700, cursor: "pointer" }}>
              Editar
            </button>
            <ConfirmDeleteButton confirmText={`Excluir o documento "${item.title}"?`} onDelete={async () => { await deleteEstrategiaDoc(item.id, item.title); onDeleted(); }} />
          </div>
        </div>
        {expanded && (
          <div
            style={{ fontSize: "0.875rem", color: "var(--admin-text-secondary)", padding: "0 1.25rem 1.25rem", lineHeight: 1.7 }}
            dangerouslySetInnerHTML={{ __html: renderMarkdownLite(item.content) }}
          />
        )}
      </div>
    );
  }

  return (
    <div style={{ padding: "1.125rem 1.25rem", borderTop: "1px solid var(--admin-border)" }}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} style={{ ...inputStyle, fontWeight: 700, marginBottom: "0.625rem" }} />
      <MarkdownEditor ref={editorRef} name="content-edit" defaultValue={item.content} minHeight={240} />
      {error && <div style={{ color: "#dc2626", fontSize: "0.8125rem", marginTop: "0.5rem" }}>{error}</div>}
      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.625rem" }}>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            setError(null);
            const content = editorRef.current?.getContent() ?? "";
            startTransition(async () => {
              try {
                await updateEstrategiaDoc(item.id, title, content);
                onSaved({ ...item, title: title.trim(), content: content.trim() });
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
        <button type="button" onClick={() => { setEditing(false); setTitle(item.title); setError(null); }} style={{ backgroundColor: "var(--admin-surface-alt)", color: "var(--admin-text)", padding: "0.4rem 0.875rem", borderRadius: "0.375rem", fontWeight: 700, fontSize: "0.8125rem", border: "1px solid var(--admin-border-strong)", cursor: "pointer" }}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

export function EstrategiaClient({ docs }: { docs: InternalDocument[] }) {
  const [items, setItems] = useState(docs);
  const [title, setTitle] = useState("");
  const editorRef = useRef<MarkdownEditorHandle>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function save() {
    setError(null);
    const content = editorRef.current?.getContent() ?? "";
    startTransition(async () => {
      try {
        const created = await createEstrategiaDoc(title, content);
        setItems((prev) => [...prev, created]);
        setTitle("");
        editorRef.current?.setContent("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao salvar.");
      }
    });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div style={{ backgroundColor: "var(--admin-surface)", borderRadius: "1rem", border: "1px solid var(--admin-border)", padding: "1.75rem" }}>
        <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "1.25rem" }}>Novo documento</h2>
        <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 700, color: "var(--admin-text-secondary)", marginBottom: "0.375rem" }}>Título</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Estratégia Digital, Crescimento e Monetização" style={{ ...inputStyle, marginBottom: "1rem" }} />
        <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 700, color: "var(--admin-text-secondary)", marginBottom: "0.375rem" }}>Conteúdo</label>
        <div style={{ marginBottom: "1rem" }}>
          <MarkdownEditor ref={editorRef} name="content" defaultValue="" minHeight={240} />
        </div>
        {error && <div style={{ color: "#dc2626", fontSize: "0.8125rem", marginBottom: "0.75rem" }}>{error}</div>}
        <button
          type="button"
          disabled={pending || !title.trim()}
          onClick={save}
          style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: "#315E9C", color: "white", padding: "0.625rem 1.25rem", borderRadius: "0.625rem", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: pending || !title.trim() ? "default" : "pointer", opacity: pending || !title.trim() ? 0.6 : 1 }}
        >
          <Save size={15} /> {pending ? "Salvando..." : "Salvar documento"}
        </button>
      </div>

      <div style={{ backgroundColor: "var(--admin-surface)", borderRadius: "1rem", border: "1px solid var(--admin-border)", overflow: "hidden" }}>
        {items.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--admin-faint)", fontSize: "0.9rem" }}>Nenhum documento cadastrado ainda.</div>
        ) : (
          items.map((item) => (
            <EstrategiaRow
              key={item.id}
              item={item}
              onSaved={(updated) => setItems((prev) => prev.map((d) => (d.id === updated.id ? updated : d)))}
              onDeleted={() => setItems((prev) => prev.filter((d) => d.id !== item.id))}
            />
          ))
        )}
      </div>
    </div>
  );
}
