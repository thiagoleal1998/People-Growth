"use client";

import { useEffect, useId, useState } from "react";
import { Loader2 } from "lucide-react";
import { loadIdentity, saveIdentity } from "@/lib/academy/identity";
import { setCourseProgress } from "@/lib/academy/progress";
import { enroll } from "@/lib/academy/enroll-client";

type Status = "checking" | "locked" | "unlocked";

// Porteira de nome/e-mail na frente do conteúdo da aula — pedida uma vez
// por navegador (identidade salva em localStorage, ver identity.ts) e
// sincronizada com academy_enrollments a cada visita, pra puxar o
// progresso salvo mesmo vindo de outro dispositivo sob o mesmo e-mail.
// Decisão explícita do usuário: bloqueia o conteúdo da aula inteiro, não
// só o registro de progresso — por isso o conteúdo só existe como prop
// (contentSlot), nunca renderizado antes do status virar "unlocked".
export function EnrollGate({
  courseId,
  courseSlug,
  contentSlot,
  labels,
}: {
  courseId: string;
  courseSlug: string;
  contentSlot: React.ReactNode;
  labels: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    submit: string;
    sending: string;
    error: string;
    privacyNote: string;
    loading: string;
  };
}) {
  const [status, setStatus] = useState<Status>("checking");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [renderedAt] = useState(() => Date.now());
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const nameId = useId();
  const emailId = useId();

  useEffect(() => {
    let cancelled = false;
    const identity = loadIdentity();
    if (!identity) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura de localStorage, só existe no cliente
      setStatus("locked");
      return;
    }
    // enroll() já engole erro de rede e devolve null (ver enroll-client.ts),
    // mas não tem timeout próprio — uma requisição que trava (sem resposta
    // de erro nem sucesso) deixava o aluno preso no "Carregando seu
    // progresso..." pra sempre, sem conseguir nem ver o conteúdo nem tentar
    // de novo. A corrida com o timeout garante que o conteúdo sempre libera,
    // na pior das hipóteses sem o progresso sincronizado desta vez.
    const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000));
    Promise.race([enroll(courseId, identity.name, identity.email), timeout]).then((result) => {
      if (cancelled) return;
      if (result) {
        setCourseProgress(courseSlug, { completedLessons: result.completedLessons, quizScores: result.quizScores });
      }
      setStatus("unlocked");
    });
    return () => {
      cancelled = true;
    };
  }, [courseId, courseSlug]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail) return;
    setSending(true);
    setError(false);
    const result = await enroll(courseId, trimmedName, trimmedEmail, website, renderedAt);
    setSending(false);
    if (!result) {
      setError(true);
      return;
    }
    saveIdentity({ name: trimmedName, email: trimmedEmail });
    setCourseProgress(courseSlug, { completedLessons: result.completedLessons, quizScores: result.quizScores });
    setStatus("unlocked");
  }

  if (status === "unlocked") {
    return <>{contentSlot}</>;
  }

  if (status === "checking") {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.625rem", padding: "4rem 0", color: "var(--site-muted)" }}>
        <Loader2 size={18} style={{ animation: "academy-spin 1s linear infinite" }} />
        {labels.loading}
        <style>{`@keyframes academy-spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "0.75rem 1rem",
    borderRadius: "0.625rem",
    border: "1px solid var(--site-border-strong)",
    fontSize: "0.9rem",
    color: "var(--site-text)",
    outline: "none",
    backgroundColor: "var(--site-card)",
    boxSizing: "border-box",
  };

  return (
    <div style={{ maxWidth: "26rem", margin: "2rem auto", backgroundColor: "var(--site-surface-alt)", border: "1px solid var(--site-border)", borderRadius: "1rem", padding: "2rem" }}>
      <h2 style={{ fontWeight: 800, fontSize: "1.25rem", color: "var(--site-text)", marginBottom: "0.5rem" }}>{labels.title}</h2>
      <p style={{ color: "var(--site-muted)", fontSize: "0.9375rem", marginBottom: "1.5rem", lineHeight: 1.6 }}>{labels.subtitle}</p>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {/* Honeypot — invisível pra gente, bots tendem a preencher tudo */}
        <input
          type="text"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: 0 }}
        />

        <div>
          <label htmlFor={nameId} style={{ display: "block", fontSize: "0.8125rem", fontWeight: 600, color: "var(--site-text-secondary)", marginBottom: "0.375rem" }}>
            {labels.nameLabel}
          </label>
          <input id={nameId} type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder={labels.namePlaceholder} style={inputStyle} />
        </div>
        <div>
          <label htmlFor={emailId} style={{ display: "block", fontSize: "0.8125rem", fontWeight: 600, color: "var(--site-text-secondary)", marginBottom: "0.375rem" }}>
            {labels.emailLabel}
          </label>
          <input id={emailId} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={labels.emailPlaceholder} style={inputStyle} />
        </div>

        {error && <p style={{ color: "#C0392B", fontSize: "0.8125rem" }}>{labels.error}</p>}

        <button
          type="submit"
          disabled={sending}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.5rem",
            backgroundColor: "#315E9C",
            color: "white",
            padding: "0.875rem 1.5rem",
            borderRadius: "0.75rem",
            fontWeight: 700,
            fontSize: "0.9375rem",
            border: "none",
            cursor: sending ? "default" : "pointer",
            opacity: sending ? 0.8 : 1,
          }}
        >
          {sending && <Loader2 size={16} style={{ animation: "academy-spin 1s linear infinite" }} />}
          {sending ? labels.sending : labels.submit}
        </button>
      </form>
      <style>{`@keyframes academy-spin { to { transform: rotate(360deg); } }`}</style>

      <p style={{ color: "var(--site-faint)", fontSize: "0.75rem", marginTop: "1rem", lineHeight: 1.5 }}>{labels.privacyNote}</p>
    </div>
  );
}
