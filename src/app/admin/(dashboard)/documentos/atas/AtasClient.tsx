"use client";

import { useRef, useState, useTransition } from "react";
import { Save, Plus, Trash2 } from "lucide-react";
import { ConfirmDeleteButton } from "@/components/admin/ui";
import { createAta, updateAta, deleteAta } from "./actions";
import type { InternalDocument, DocumentTask } from "@/types/database.types";

type Person = { id: string; name: string };
type ActivityDraft = { title: string; descricao: string; prazo: string; responsavelIds: string[] };
const emptyActivity = (): ActivityDraft => ({ title: "", descricao: "", prazo: "", responsavelIds: [] });

const inputStyle = { width: "100%", padding: "0.5rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--admin-border-strong)", fontSize: "0.875rem", backgroundColor: "var(--admin-surface)", color: "var(--admin-text)" };
const textareaStyle = { ...inputStyle, minHeight: 220, fontFamily: "inherit", lineHeight: 1.6, resize: "vertical" as const };

const STATUS_COLORS: Record<string, { bg: string; fg: string }> = {
  "Finalizado": { bg: "#dcfce7", fg: "#166534" },
  "Em andamento": { bg: "#fef3c7", fg: "#92400e" },
  "Não iniciado": { bg: "#f1f5f9", fg: "#475569" },
};

function formatDate(iso: string | null) {
  if (!iso) return null;
  // timeZone pinned — see ArticlesTabs.tsx for why.
  return new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" });
}

function TaskRow({ task }: { task: DocumentTask }) {
  const colors = (task.status && STATUS_COLORS[task.status]) || { bg: "#f1f5f9", fg: "#475569" };
  return (
    <div style={{ padding: "0.625rem 0", borderTop: "1px solid var(--admin-border)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.75rem" }}>
        <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "var(--admin-text)", minWidth: 0, overflowWrap: "anywhere" }}>
          {task.number}. {task.title}
        </div>
        {task.status && (
          <span style={{ flexShrink: 0, fontSize: "0.6875rem", fontWeight: 700, padding: "0.125rem 0.5rem", borderRadius: "999px", backgroundColor: colors.bg, color: colors.fg, whiteSpace: "nowrap" }}>
            {task.status}
          </span>
        )}
      </div>
      <div style={{ fontSize: "0.75rem", color: "var(--admin-faint)", marginTop: "0.125rem" }}>
        {[task.responsavel && `Responsável: ${task.responsavel}`, task.prazo && `Prazo: ${task.prazo}`].filter(Boolean).join(" · ")}
      </div>
      {task.anotacoes && <div style={{ fontSize: "0.8125rem", color: "var(--admin-text-secondary)", marginTop: "0.25rem" }}>{task.anotacoes}</div>}
      {task.acoes.length > 0 && (
        <ul style={{ fontSize: "0.8125rem", color: "var(--admin-text-secondary)", marginTop: "0.25rem", paddingLeft: "1.125rem" }}>
          {task.acoes.map((a, i) => (
            <li key={i}>{a}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TaskList({ tasks }: { tasks: DocumentTask[] }) {
  const topicos = tasks.filter((t) => t.section === "topicos");
  const pauta = tasks.filter((t) => t.section === "pauta");
  return (
    <div style={{ marginTop: "0.625rem" }}>
      {topicos.length > 0 && (
        <div>
          <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "var(--admin-faint)", textTransform: "uppercase", letterSpacing: "0.03em" }}>Tópicos</div>
          {topicos.map((t) => (
            <TaskRow key={`t-${t.number}`} task={t} />
          ))}
        </div>
      )}
      {pauta.length > 0 && (
        <div style={{ marginTop: "1rem" }}>
          <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "var(--admin-faint)", textTransform: "uppercase", letterSpacing: "0.03em" }}>Pauta</div>
          {pauta.map((t) => (
            <TaskRow key={`p-${t.number}`} task={t} />
          ))}
        </div>
      )}
    </div>
  );
}

function AtaRow({ item, onSaved, onDeleted }: { item: InternalDocument; onSaved: (a: InternalDocument) => void; onDeleted: () => void }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [documentDate, setDocumentDate] = useState(item.document_date ?? "");
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!editing) {
    const label = formatDate(item.document_date);
    return (
      <div style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: "0.9375rem", color: "var(--admin-text)" }}>{item.title}</div>
            {label && <div style={{ fontSize: "0.75rem", color: "var(--admin-faint)", marginTop: "0.125rem" }}>{label}</div>}
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
            <button type="button" onClick={() => setEditing(true)} style={{ padding: "0.375rem 0.75rem", borderRadius: "0.375rem", border: "1px solid var(--admin-border-strong)", backgroundColor: "var(--admin-surface-alt)", color: "var(--admin-text)", fontSize: "0.8125rem", fontWeight: 700, cursor: "pointer" }}>
              Editar
            </button>
            <ConfirmDeleteButton confirmText={`Excluir a ata "${item.title}"?`} onDelete={async () => { await deleteAta(item.id, item.title); onDeleted(); }} />
          </div>
        </div>
        {item.tasks && item.tasks.length > 0 ? (
          <TaskList tasks={item.tasks} />
        ) : (
          <pre style={{ fontSize: "0.875rem", color: "var(--admin-text-secondary)", marginTop: "0.625rem", lineHeight: 1.6, whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "inherit", margin: "0.625rem 0 0" }}>
            {item.content}
          </pre>
        )}
      </div>
    );
  }

  return (
    <div style={{ padding: "1.5rem" }}>
      <div style={{ display: "flex", gap: "0.625rem", marginBottom: "0.625rem", flexWrap: "wrap" }}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} style={{ ...inputStyle, flex: "1 1 220px", fontWeight: 700 }} />
        <input type="date" value={documentDate} onChange={(e) => setDocumentDate(e.target.value)} style={{ ...inputStyle, flex: "0 0 160px" }} />
      </div>
      <textarea ref={contentRef} defaultValue={item.content} style={textareaStyle} />
      {error && <div style={{ color: "#dc2626", fontSize: "0.8125rem", marginTop: "0.5rem" }}>{error}</div>}
      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.625rem" }}>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            setError(null);
            const content = contentRef.current?.value ?? "";
            startTransition(async () => {
              try {
                await updateAta(item.id, title, content, documentDate || null);
                onSaved({ ...item, title: title.trim(), content: content.trim(), document_date: documentDate || null });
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
        <button type="button" onClick={() => { setEditing(false); setTitle(item.title); setDocumentDate(item.document_date ?? ""); setError(null); }} style={{ backgroundColor: "var(--admin-surface-alt)", color: "var(--admin-text)", padding: "0.4rem 0.875rem", borderRadius: "0.375rem", fontWeight: 700, fontSize: "0.8125rem", border: "1px solid var(--admin-border-strong)", cursor: "pointer" }}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

function ActivityEditor({
  activity,
  people,
  onChange,
  onRemove,
  removable,
}: {
  activity: ActivityDraft;
  people: Person[];
  onChange: (next: ActivityDraft) => void;
  onRemove: () => void;
  removable: boolean;
}) {
  function toggleResponsavel(id: string) {
    onChange({
      ...activity,
      responsavelIds: activity.responsavelIds.includes(id) ? activity.responsavelIds.filter((r) => r !== id) : [...activity.responsavelIds, id],
    });
  }

  return (
    <div style={{ border: "1px solid var(--admin-border)", borderRadius: "0.75rem", padding: "1.125rem", marginBottom: "0.875rem" }}>
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.625rem" }}>
        <input
          value={activity.title}
          onChange={(e) => onChange({ ...activity, title: e.target.value })}
          placeholder="Título da atividade"
          style={{ ...inputStyle, flex: 1, fontWeight: 700 }}
        />
        {removable && (
          <button type="button" onClick={onRemove} title="Remover atividade" style={{ padding: "0.375rem", color: "#ef4444", background: "none", border: "none", cursor: "pointer", borderRadius: "0.375rem", flexShrink: 0 }}>
            <Trash2 size={16} />
          </button>
        )}
      </div>

      <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "var(--admin-text-secondary)", marginBottom: "0.375rem" }}>Responsável</label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem", marginBottom: "0.75rem" }}>
        {people.map((p) => {
          const checked = activity.responsavelIds.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => toggleResponsavel(p.id)}
              style={{
                padding: "0.3125rem 0.75rem",
                borderRadius: "999px",
                border: `1px solid ${checked ? "#315E9C" : "var(--admin-border-strong)"}`,
                backgroundColor: checked ? "rgba(49, 94, 156,0.1)" : "var(--admin-surface)",
                color: checked ? "#315E9C" : "var(--admin-text-secondary)",
                fontWeight: 600,
                fontSize: "0.75rem",
                cursor: "pointer",
              }}
            >
              {p.name}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: "0.625rem", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 220px" }}>
          <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "var(--admin-text-secondary)", marginBottom: "0.375rem" }}>Descrição</label>
          <textarea
            value={activity.descricao}
            onChange={(e) => onChange({ ...activity, descricao: e.target.value })}
            style={{ ...inputStyle, minHeight: 70, fontFamily: "inherit", resize: "vertical" as const }}
            placeholder="O que precisa ser feito"
          />
        </div>
        <div style={{ flex: "0 0 160px" }}>
          <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "var(--admin-text-secondary)", marginBottom: "0.375rem" }}>Prazo</label>
          <input type="date" value={activity.prazo} onChange={(e) => onChange({ ...activity, prazo: e.target.value })} style={inputStyle} />
        </div>
      </div>
    </div>
  );
}

export function AtasClient({ atas, people }: { atas: InternalDocument[]; people: Person[] }) {
  const [items, setItems] = useState(atas);
  const [activeId, setActiveId] = useState<string | null>(atas[0]?.id ?? null);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [documentDate, setDocumentDate] = useState("");
  const [activities, setActivities] = useState<ActivityDraft[]>([emptyActivity()]);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const active = items.find((i) => i.id === activeId) ?? items[0] ?? null;

  function updateActivity(index: number, next: ActivityDraft) {
    setActivities((prev) => prev.map((a, i) => (i === index ? next : a)));
  }

  function removeActivity(index: number) {
    setActivities((prev) => prev.filter((_, i) => i !== index));
  }

  function save() {
    setError(null);
    startTransition(async () => {
      try {
        const created = await createAta(
          title,
          documentDate || null,
          activities
            .filter((a) => a.title.trim())
            .map((a) => ({
              title: a.title,
              descricao: a.descricao,
              prazo: a.prazo || null,
              responsaveis: a.responsavelIds.map((id) => ({ id, name: people.find((p) => p.id === id)?.name ?? "" })),
            }))
        );
        setItems((prev) => [created, ...prev]);
        setActiveId(created.id);
        setCreating(false);
        setTitle("");
        setDocumentDate("");
        setActivities([emptyActivity()]);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erro ao salvar.");
      }
    });
  }

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem", marginBottom: "1.25rem" }}>
        {items.map((item) => {
          const label = formatDate(item.document_date) ?? item.title;
          const isActive = item.id === active?.id && !creating;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => { setActiveId(item.id); setCreating(false); }}
              style={{
                padding: "0.5rem 1rem",
                borderRadius: "0.5rem",
                border: `1px solid ${isActive ? "#315E9C" : "var(--admin-border-strong)"}`,
                backgroundColor: isActive ? "rgba(49, 94, 156,0.1)" : "var(--admin-surface)",
                color: isActive ? "#315E9C" : "var(--admin-text-secondary)",
                fontWeight: 700,
                fontSize: "0.8125rem",
                cursor: "pointer",
              }}
            >
              {label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setCreating(true)}
          style={{
            padding: "0.5rem 1rem",
            borderRadius: "0.5rem",
            border: `1px solid ${creating ? "#315E9C" : "var(--admin-border-strong)"}`,
            backgroundColor: creating ? "rgba(49, 94, 156,0.1)" : "var(--admin-surface)",
            color: creating ? "#315E9C" : "var(--admin-text-secondary)",
            fontWeight: 700,
            fontSize: "0.8125rem",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.375rem",
          }}
        >
          <Plus size={14} /> Nova ata
        </button>
      </div>

      {creating ? (
        <div style={{ backgroundColor: "var(--admin-surface)", borderRadius: "1rem", border: "1px solid var(--admin-border)", padding: "1.75rem", maxWidth: "720px" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "1.25rem" }}>Nova ata</h2>
          <div style={{ display: "flex", gap: "0.625rem", marginBottom: "1.25rem", flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 260px" }}>
              <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 700, color: "var(--admin-text-secondary)", marginBottom: "0.375rem" }}>Título</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Ata - Reunião de planejamento" style={inputStyle} />
            </div>
            <div style={{ flex: "0 0 160px" }}>
              <label style={{ display: "block", fontSize: "0.8125rem", fontWeight: 700, color: "var(--admin-text-secondary)", marginBottom: "0.375rem" }}>Data da reunião</label>
              <input type="date" value={documentDate} onChange={(e) => setDocumentDate(e.target.value)} style={inputStyle} />
            </div>
          </div>

          <h3 style={{ fontSize: "0.875rem", fontWeight: 800, color: "var(--admin-text)", marginBottom: "0.75rem" }}>Atividades</h3>
          {activities.map((activity, i) => (
            <ActivityEditor
              key={i}
              activity={activity}
              people={people}
              onChange={(next) => updateActivity(i, next)}
              onRemove={() => removeActivity(i)}
              removable={activities.length > 1}
            />
          ))}
          <button
            type="button"
            onClick={() => setActivities((prev) => [...prev, emptyActivity()])}
            style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", padding: "0.5rem 0.875rem", borderRadius: "0.5rem", border: "1px dashed var(--admin-border-strong)", backgroundColor: "var(--admin-surface-alt)", color: "var(--admin-text-secondary)", fontSize: "0.8125rem", fontWeight: 700, cursor: "pointer", marginBottom: "1.25rem" }}
          >
            <Plus size={14} /> Adicionar atividade
          </button>

          {error && <div style={{ color: "#dc2626", fontSize: "0.8125rem", marginBottom: "0.75rem" }}>{error}</div>}
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              disabled={pending || !title.trim()}
              onClick={save}
              style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: "#315E9C", color: "white", padding: "0.625rem 1.25rem", borderRadius: "0.625rem", fontWeight: 700, fontSize: "0.875rem", border: "none", cursor: pending || !title.trim() ? "default" : "pointer", opacity: pending || !title.trim() ? 0.6 : 1 }}
            >
              <Save size={15} /> {pending ? "Salvando..." : "Salvar ata"}
            </button>
            <button type="button" onClick={() => { setCreating(false); setError(null); }} style={{ backgroundColor: "var(--admin-surface-alt)", color: "var(--admin-text)", padding: "0.625rem 1.25rem", borderRadius: "0.625rem", fontWeight: 700, fontSize: "0.875rem", border: "1px solid var(--admin-border-strong)", cursor: "pointer" }}>
              Cancelar
            </button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div style={{ backgroundColor: "var(--admin-surface)", borderRadius: "1rem", border: "1px solid var(--admin-border)", padding: "3rem", textAlign: "center", color: "var(--admin-faint)", fontSize: "0.9rem" }}>
          Nenhuma ata cadastrada ainda.
        </div>
      ) : active ? (
        <div style={{ backgroundColor: "var(--admin-surface)", borderRadius: "1rem", border: "1px solid var(--admin-border)", overflow: "hidden", minWidth: 0 }}>
          <AtaRow
            key={active.id}
            item={active}
            onSaved={(updated) => setItems((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))}
            onDeleted={() => {
              setItems((prev) => {
                const next = prev.filter((a) => a.id !== active.id);
                setActiveId(next[0]?.id ?? null);
                return next;
              });
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
