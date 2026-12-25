"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { confirmDialog, alertDialog } from "./dialog-store";

// 2FA is mandatory (no "disable permanently" option) — unenrolling here only
// clears the current factor so the next login forces the setup screen again
// (src/app/admin/login/LoginForm.tsx), e.g. after losing the authenticator
// device. unenroll() requires an aal2 session, which this card can always
// assume: proxy.ts never lets a non-aal2 session reach any panel page this
// card lives on.
export function MfaSettingsCard() {
  const [status, setStatus] = useState<"loading" | "active" | "none">("loading");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const { data } = await supabase.auth.mfa.listFactors();
      setStatus((data?.totp?.length ?? 0) > 0 ? "active" : "none");
    })();
  }, []);

  async function handleReset() {
    const supabase = createClient();
    const { data } = await supabase.auth.mfa.listFactors();
    const factor = data?.totp?.[0];
    if (!factor) return;

    const ok = await confirmDialog(
      "Desativar a autenticação de dois fatores atual? Você vai precisar configurar de novo (com o app autenticador) no próximo login."
    );
    if (!ok) return;

    setPending(true);
    const { error } = await supabase.auth.mfa.unenroll({ factorId: factor.id });
    if (error) {
      setPending(false);
      await alertDialog("Não foi possível desativar. Tente novamente.");
      return;
    }
    window.location.href = "/admin/login";
  }

  return (
    <div style={{ backgroundColor: "white", borderRadius: "1rem", border: "1px solid #eef1f4", padding: "1.75rem", marginBottom: "1.5rem" }}>
      <h2 style={{ fontSize: "1rem", fontWeight: 800, color: "#0d1b2a", marginBottom: "1.125rem" }}>Segurança — autenticação de dois fatores</h2>
      {status === "loading" ? (
        <Loader2 size={18} className="admin-spin" color="#64748b" />
      ) : status === "active" ? (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#06a87c", fontSize: "0.875rem", fontWeight: 700, marginBottom: "1rem" }}>
            <ShieldCheck size={17} /> Ativa nesta conta
          </div>
          <button
            type="button"
            disabled={pending}
            onClick={handleReset}
            style={{ backgroundColor: "var(--admin-surface-alt, #f1f5f9)", color: "#0f172a", padding: "0.625rem 1.25rem", borderRadius: "0.625rem", fontWeight: 700, fontSize: "0.875rem", border: "1px solid #cbd5e1", cursor: pending ? "default" : "pointer", opacity: pending ? 0.6 : 1 }}
          >
            {pending ? "Desativando..." : "Trocei de celular / perdi o acesso: reconfigurar"}
          </button>
        </>
      ) : (
        <div style={{ color: "#64748b", fontSize: "0.875rem" }}>
          Nenhum autenticador configurado — isso não deveria acontecer, já que é obrigatório. Saia e entre de novo para configurar.
        </div>
      )}
    </div>
  );
}
