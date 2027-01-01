// Identidade leve (nome + e-mail) guardada no navegador pra não pedir de
// novo a cada curso — só pede de novo em outro navegador/dispositivo, ou
// se o usuário limpar os dados do site. Não é conta real (sem senha/
// login); só o bastante pra virar lead e retomar o progresso salvo no
// servidor (academy_enrollments, ver EnrollGate.tsx).
export type AcademyIdentity = { email: string; name: string };

const KEY = "academy:identity";

export function loadIdentity(): AcademyIdentity | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AcademyIdentity>;
    if (!parsed.email || !parsed.name) return null;
    return { email: parsed.email, name: parsed.name };
  } catch {
    return null;
  }
}

export function saveIdentity(identity: AcademyIdentity): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(identity));
  } catch {
    // localStorage indisponível (modo privado/cota cheia) — segue sem persistir
  }
}
