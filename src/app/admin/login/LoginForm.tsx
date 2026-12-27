"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Loader2, Sparkles, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { setRememberMeMarker } from "@/lib/supabase/remember-me";
import { APP_VERSION } from "@/lib/version";
import type { Columnist } from "@/types/database.types";

export function LoginForm({ logoUrl, columnists }: { logoUrl?: string; columnists: Columnist[] }) {
  const [mode, setMode] = useState<"login" | "forgot">("login");

  return (
    <div className="login-root" style={{ minHeight: "100vh", display: "flex" }}>
      <div className="login-brand-panel" style={{ flex: "1 1 50%", background: "linear-gradient(135deg, #0d1b2a 0%, #162236 50%, #1a1f3e 100%)", position: "relative", overflow: "hidden", padding: "3rem", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "radial-gradient(circle at 20% 30%, rgba(49, 94, 156,0.15) 0%, transparent 55%), radial-gradient(circle at 80% 75%, rgba(200, 154, 74,0.1) 0%, transparent 50%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage: "radial-gradient(circle at 35% 40%, black 0%, transparent 65%)",
            WebkitMaskImage: "radial-gradient(circle at 35% 40%, black 0%, transparent 65%)",
            pointerEvents: "none",
          }}
        />
        <div style={{ position: "absolute", width: "22rem", height: "22rem", borderRadius: "50%", background: "#315E9C", opacity: 0.18, filter: "blur(90px)", top: "-6rem", right: "-6rem", pointerEvents: "none" }} />
        <div style={{ position: "absolute", width: "18rem", height: "18rem", borderRadius: "50%", background: "#C89A4A", opacity: 0.14, filter: "blur(90px)", bottom: "-4rem", left: "-4rem", pointerEvents: "none" }} />
        <div style={{ position: "relative", maxWidth: "440px" }}>
          {logoUrl ? (
            <>
              <span style={{ display: "block", textAlign: "center", fontSize: "0.6875rem", fontWeight: 700, color: "rgba(255,255,255,0.45)", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "0.375rem" }}>
                Grupo
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logoUrl} alt="Festina" style={{ height: "3.0375rem", width: "auto", display: "block", margin: "0 auto 2rem" }} />
            </>
          ) : (
            <div style={{ fontWeight: 800, fontSize: "1.5rem", marginBottom: "2rem", background: "linear-gradient(135deg, #315E9C, #C89A4A)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Festina
            </div>
          )}

          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", backgroundColor: "rgba(49, 94, 156,0.15)", border: "1px solid rgba(49, 94, 156,0.3)", borderRadius: "9999px", padding: "0.375rem 1rem", marginBottom: "1.5rem" }}>
            <Sparkles size={13} color="#C89A4A" />
            <span style={{ fontSize: "0.75rem", color: "#C89A4A", fontWeight: 600 }}>Painel do portal</span>
          </div>

          <h1 style={{ fontSize: "2.25rem", fontWeight: 800, color: "white", lineHeight: 1.15, marginBottom: "1rem" }}>
            Bem-vindo de volta.
            <br />
            Vamos construir <span style={{ background: "linear-gradient(135deg, #315E9C, #C89A4A)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>juntos</span>.
          </h1>
          <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "1rem", lineHeight: 1.6, marginBottom: columnists.length > 0 ? "2.5rem" : 0 }}>
            Publique artigos, acompanhe métricas e mantenha o Grupo Festina sempre atualizado — tudo em um só lugar.
          </p>

          {columnists.length > 0 && (
            <div style={{ paddingTop: "2rem", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ fontSize: "0.6875rem", fontWeight: 700, color: "#C89A4A", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "1rem" }}>
                Quem está por trás do Grupo Festina
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
              {columnists.slice(0, 4).map((columnist) => (
                <div key={columnist.id} style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
                  <div
                    style={{
                      width: "2.25rem",
                      height: "2.25rem",
                      borderRadius: "50%",
                      flexShrink: 0,
                      background: columnist.photo_url ? `url("${columnist.photo_url}") center/cover` : "linear-gradient(135deg, #315E9C, #C89A4A)",
                    }}
                  />
                  <span style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.8125rem", fontWeight: 600 }}>{columnist.name}</span>
                </div>
              ))}
              </div>
            </div>
          )}
        </div>

        <div className="login-version" style={{ position: "absolute", left: "3rem", bottom: "1.5rem", color: "rgba(255,255,255,0.25)", fontSize: "0.75rem" }}>v{APP_VERSION}</div>
      </div>

      <div className="login-form-panel" style={{ flex: "1 1 50%", position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#f8fafc", padding: "1.5rem" }}>
        <div style={{ position: "absolute", width: "26rem", height: "26rem", borderRadius: "50%", background: "#315E9C", opacity: 0.06, filter: "blur(100px)", top: "-8rem", left: "-8rem", pointerEvents: "none" }} />
        <div style={{ position: "absolute", width: "20rem", height: "20rem", borderRadius: "50%", background: "#C89A4A", opacity: 0.06, filter: "blur(100px)", bottom: "-6rem", right: "-6rem", pointerEvents: "none" }} />
        <div style={{ position: "relative", width: "100%", maxWidth: "360px" }}>
          <div className="login-mobile-logo" style={{ display: "none", marginBottom: "1.5rem" }}>
            {logoUrl ? (
              <>
                <span style={{ display: "block", fontSize: "0.5625rem", fontWeight: 700, color: "rgba(13,27,42,0.45)", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: "0.1875rem" }}>
                  Grupo
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoUrl} alt="Festina" style={{ height: "1.62rem", width: "auto" }} />
              </>
            ) : (
              <div style={{ fontWeight: 800, fontSize: "1.25rem", background: "linear-gradient(135deg, #315E9C, #C89A4A)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Festina
              </div>
            )}
          </div>

          {mode === "login" ? (
            <LoginFields onForgotPassword={() => setMode("forgot")} />
          ) : (
            <ForgotPasswordFields onBack={() => setMode("login")} />
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 860px) {
          .login-root { flex-direction: column; min-height: auto !important; }
          .login-brand-panel { display: flex !important; flex: none !important; padding: 2.5rem 1.5rem !important; justify-content: flex-start !important; }
          .login-version { position: static !important; margin-top: 2rem; }
          .login-brand-panel h1 { font-size: 1.75rem !important; }
          .login-form-panel { flex: none !important; padding: 2rem 1.25rem 2.5rem !important; }
          .login-mobile-logo { display: none !important; }
        }
      `}</style>
    </div>
  );
}

function LoginFields({ onForgotPassword }: { onForgotPassword: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  // Autofocus on phones scrolls the page past the brand panel on load, so the
  // email field is focused only where there is room for the panel above it.
  useEffect(() => {
    if (window.matchMedia("(min-width: 861px)").matches) emailRef.current?.focus();
  }, []);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // After a correct password, every account must pass through a TOTP step
  // (2FA is mandatory, not opt-in) before the hard-navigation to the panel —
  // "challenge" for an account with an already-enrolled authenticator,
  // "setup" the very first time, with no way to skip either. "checking" is
  // the brief instant on mount while we find out if there's already a valid
  // (aal1) session — proxy.ts sends an authenticated-but-not-aal2 user back
  // to this same /admin/login page, so this form must be able to resume
  // straight at the MFA step without asking for the password again.
  const [mfaStep, setMfaStep] = useState<"checking" | "challenge" | "setup" | null>("checking");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [mfaError, setMfaError] = useState<string | null>(null);
  const [mfaLoading, setMfaLoading] = useState(false);

  // Shared by the post-password-submit path and the "already has a session"
  // path on mount — both land the user on the same challenge/setup step.
  async function resolveMfaStep(supabase: ReturnType<typeof createClient>) {
    const { data: factorsData, error: factorsError } = await supabase.auth.mfa.listFactors();
    if (factorsError) {
      setMfaStep(null);
      setError("Não foi possível verificar a autenticação de dois fatores. Tente novamente.");
      return;
    }

    if ((factorsData.totp?.length ?? 0) > 0) {
      setFactorId(factorsData.totp[0].id);
      setMfaStep("challenge");
      return;
    }

    // listFactors()'s totp/phone/webauthn arrays only ever include verified
    // factors (see auth-js's _listFactors) — an abandoned setup attempt
    // (closed the tab before scanning/confirming) leaves an *unverified* TOTP
    // factor behind that doesn't show up there, but still blocks a fresh
    // enroll() call below with an error, since its secret can't be
    // retrieved again anyway, the only way forward is to clear it first.
    const staleFactor = factorsData.all?.find(
      (f) => f.factor_type === "totp" && f.status === "unverified"
    );
    if (staleFactor) {
      await supabase.auth.mfa.unenroll({ factorId: staleFactor.id });
    }

    // Without an explicit issuer, Supabase falls back to the project's own
    // SITE_URL (e.g. "localhost:3000" in dev) as the name shown inside the
    // user's authenticator app instead of the product name.
    const { data: enrollData, error: enrollError } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      issuer: "Grupo Festina",
    });
    if (enrollError || !enrollData) {
      setMfaStep(null);
      setError("Não foi possível iniciar a configuração da autenticação de dois fatores. Tente novamente.");
      return;
    }
    setFactorId(enrollData.id);
    // enrollData.totp.qr_code is already a ready-to-use data: URI (an SVG,
    // not a bare SVG string) — wrapping it in another "data:image/svg+xml,"
    // prefix double-encoded it and broke the <img>.
    setQrCode(enrollData.totp.qr_code);
    setSecret(enrollData.totp.secret);
    setMfaStep("setup");
  }

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setMfaStep(null);
        return;
      }
      const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalData?.currentLevel === "aal2") {
        // Satisfied already (shouldn't normally reach the login page in this
        // state — proxy.ts would have redirected away — but if it does,
        // just finish the job rather than show a form for no reason).
        window.location.href = "/admin";
        return;
      }
      await resolveMfaStep(supabase);
    })();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const rateLimitRes = await fetch("/api/auth/login-rate-limit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    if (rateLimitRes && rateLimitRes.status === 429) {
      const data = await rateLimitRes.json().catch(() => null);
      setLoading(false);
      setError(data?.error ?? "Muitas tentativas de login. Aguarde alguns minutos e tente novamente.");
      return;
    }

    setRememberMeMarker(rememberMe);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setLoading(false);
      setError("E-mail ou senha inválidos.");
      return;
    }

    await fetch("/api/auth/log-activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "login" }),
    }).catch(() => {});

    await resolveMfaStep(supabase);
    setLoading(false);
  }

  async function handleMfaConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId) return;
    setMfaError(null);
    setMfaLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: mfaCode.trim() });
    if (error) {
      setMfaLoading(false);
      setMfaError("Código inválido. Confira o app autenticador e tente de novo.");
      return;
    }

    // Loading stays true through the hard navigation — see the comment on
    // the credentials step's own submit for why.
    window.location.href = "/admin";
  }

  if (mfaStep === "checking") {
    return (
      <div style={{ backgroundColor: "white", borderRadius: "1rem", padding: "2rem", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0", display: "flex", justifyContent: "center" }}>
        <Loader2 size={20} className="admin-spin" color="#315E9C" />
      </div>
    );
  }

  if (mfaStep === "challenge") {
    return (
      <form onSubmit={handleMfaConfirm} style={{ backgroundColor: "white", borderRadius: "1rem", padding: "2rem", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0" }}>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.25rem" }}>Autenticação de dois fatores</h2>
        <div style={{ color: "#64748b", fontSize: "0.875rem", marginBottom: "1.5rem" }}>Informe o código de 6 dígitos do seu app autenticador.</div>
        <input
          type="text"
          inputMode="numeric"
          autoFocus
          maxLength={6}
          required
          value={mfaCode}
          onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ""))}
          placeholder="000000"
          style={{ width: "100%", padding: "0.625rem 0.75rem", borderRadius: "0.5rem", border: "1px solid #cbd5e1", marginBottom: "1rem", fontSize: "1.25rem", letterSpacing: "0.3em", textAlign: "center", boxSizing: "border-box" }}
        />
        {mfaError && <div style={{ color: "#dc2626", fontSize: "0.8rem", marginBottom: "1rem" }}>{mfaError}</div>}
        <button
          type="submit"
          disabled={mfaLoading || mfaCode.length !== 6}
          style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", padding: "0.75rem", borderRadius: "0.5rem", border: "none", backgroundColor: "#315E9C", color: "white", fontWeight: 600, fontSize: "0.9rem", cursor: mfaLoading || mfaCode.length !== 6 ? "default" : "pointer", opacity: mfaLoading || mfaCode.length !== 6 ? 0.7 : 1 }}
        >
          {mfaLoading && <Loader2 size={16} className="admin-spin" />}
          {mfaLoading ? "Verificando..." : "Confirmar"}
        </button>
      </form>
    );
  }

  if (mfaStep === "setup") {
    return (
      <form onSubmit={handleMfaConfirm} style={{ backgroundColor: "white", borderRadius: "1rem", padding: "2rem", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0" }}>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.25rem" }}>Configure a autenticação de dois fatores</h2>
        <div style={{ color: "#64748b", fontSize: "0.875rem", marginBottom: "1.25rem" }}>
          É obrigatório em todas as contas. Escaneie o QR code com um app autenticador (Google Authenticator, Authy, 1Password etc.) e informe o código gerado.
        </div>
        {qrCode && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qrCode} alt="QR code da autenticação de dois fatores" style={{ display: "block", width: "10rem", height: "10rem", margin: "0 auto 1rem" }} />
        )}
        {secret && (
          <div style={{ fontSize: "0.75rem", color: "#64748b", textAlign: "center", marginBottom: "1.25rem" }}>
            Não consegue escanear? Informe esta chave manualmente: <br />
            <code style={{ fontSize: "0.8125rem", fontWeight: 700, color: "#0f172a", letterSpacing: "0.05em" }}>{secret}</code>
          </div>
        )}
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          required
          value={mfaCode}
          onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ""))}
          placeholder="000000"
          style={{ width: "100%", padding: "0.625rem 0.75rem", borderRadius: "0.5rem", border: "1px solid #cbd5e1", marginBottom: "1rem", fontSize: "1.25rem", letterSpacing: "0.3em", textAlign: "center", boxSizing: "border-box" }}
        />
        {mfaError && <div style={{ color: "#dc2626", fontSize: "0.8rem", marginBottom: "1rem" }}>{mfaError}</div>}
        <button
          type="submit"
          disabled={mfaLoading || mfaCode.length !== 6}
          style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", padding: "0.75rem", borderRadius: "0.5rem", border: "none", backgroundColor: "#315E9C", color: "white", fontWeight: 600, fontSize: "0.9rem", cursor: mfaLoading || mfaCode.length !== 6 ? "default" : "pointer", opacity: mfaLoading || mfaCode.length !== 6 ? 0.7 : 1 }}
        >
          {mfaLoading && <Loader2 size={16} className="admin-spin" />}
          {mfaLoading ? "Verificando..." : "Ativar e entrar"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ backgroundColor: "white", borderRadius: "1rem", padding: "2rem", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0" }}>
      <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.25rem" }}>Entrar</h2>
      <div style={{ color: "#64748b", fontSize: "0.875rem", marginBottom: "1.5rem" }}>Informe seu e-mail e senha para continuar.</div>

      <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#334155", marginBottom: "0.375rem" }}>
        E-mail
      </label>
      <input
        ref={emailRef}
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{
          width: "100%",
          padding: "0.625rem 0.75rem",
          borderRadius: "0.5rem",
          border: "1px solid #cbd5e1",
          marginBottom: "1rem",
          fontSize: "0.9rem",
          boxSizing: "border-box",
        }}
      />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "0.375rem" }}>
        <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "#334155" }}>Senha</label>
        <button type="button" onClick={onForgotPassword} style={{ background: "none", border: "none", color: "#315E9C", fontSize: "0.75rem", fontWeight: 600, cursor: "pointer", padding: 0 }}>
          Esqueci minha senha
        </button>
      </div>
      <div style={{ position: "relative", marginBottom: "1.25rem" }}>
        <input
          type={showPassword ? "text" : "password"}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "0.625rem 2.5rem 0.625rem 0.75rem",
            borderRadius: "0.5rem",
            border: "1px solid #cbd5e1",
            fontSize: "0.9rem",
            boxSizing: "border-box",
          }}
        />
        <button
          type="button"
          onClick={() => setShowPassword((v) => !v)}
          aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
          style={{ position: "absolute", right: "0.625rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#94a3b8", cursor: "pointer", display: "flex" }}
        >
          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>

      <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.25rem", cursor: "pointer", userSelect: "none" }}>
        <input
          type="checkbox"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
          style={{ width: "1rem", height: "1rem", accentColor: "#315E9C", cursor: "pointer" }}
        />
        <span style={{ fontSize: "0.8125rem", color: "#334155", fontWeight: 500 }}>Manter-me conectado por 14 dias</span>
      </label>

      {error && <div style={{ color: "#dc2626", fontSize: "0.8rem", marginBottom: "1rem" }}>{error}</div>}

      <button
        type="submit"
        disabled={loading}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.5rem",
          padding: "0.75rem",
          borderRadius: "0.5rem",
          border: "none",
          backgroundColor: "#315E9C",
          color: "white",
          fontWeight: 600,
          fontSize: "0.9rem",
          cursor: loading ? "default" : "pointer",
          opacity: loading ? 0.7 : 1,
        }}
      >
        {loading && <Loader2 size={16} className="admin-spin" />}
        {loading ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}

function ForgotPasswordFields({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/password-reset-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Erro ao enviar o pedido.");
      }
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar o pedido.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ backgroundColor: "white", borderRadius: "1rem", padding: "2rem", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid #e2e8f0" }}>
      <button type="button" onClick={onBack} style={{ display: "flex", alignItems: "center", gap: "0.375rem", background: "none", border: "none", color: "#64748b", fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer", padding: 0, marginBottom: "1.25rem" }}>
        <ArrowLeft size={14} /> Voltar para login
      </button>

      {sent ? (
        <div>
          <h2 style={{ fontSize: "1.125rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.5rem" }}>Pedido enviado</h2>
          <p style={{ color: "#64748b", fontSize: "0.875rem", lineHeight: 1.5 }}>
            Se esse e-mail tiver uma conta aqui, um administrador foi avisado e vai definir uma nova senha para você em breve.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <h2 style={{ fontSize: "1.125rem", fontWeight: 800, color: "#0f172a", marginBottom: "0.25rem" }}>Esqueci minha senha</h2>
          <p style={{ color: "#64748b", fontSize: "0.8125rem", marginBottom: "1.25rem", lineHeight: 1.5 }}>
            Informe seu e-mail de acesso. Um administrador será avisado e vai definir uma nova senha para você.
          </p>

          <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, color: "#334155", marginBottom: "0.375rem" }}>
            E-mail
          </label>
          <input
            type="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: "100%", padding: "0.625rem 0.75rem", borderRadius: "0.5rem", border: "1px solid #cbd5e1", marginBottom: "1rem", fontSize: "0.9rem", boxSizing: "border-box" }}
          />

          {error && <div style={{ color: "#dc2626", fontSize: "0.8rem", marginBottom: "1rem" }}>{error}</div>}

          <button
            type="submit"
            disabled={loading}
            style={{ width: "100%", padding: "0.75rem", borderRadius: "0.5rem", border: "none", backgroundColor: "#315E9C", color: "white", fontWeight: 600, fontSize: "0.9rem", cursor: loading ? "default" : "pointer", opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "Enviando..." : "Enviar pedido"}
          </button>
        </form>
      )}
    </div>
  );
}
