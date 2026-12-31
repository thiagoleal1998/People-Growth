// Favoritos da Biblioteca de Prompts — só no navegador, sem conta de
// usuário (mesmo espírito de src/lib/festina-tools/company-profile.ts).
const STORAGE_KEY = "ai-lab:prompt-favorites";

export function loadFavoriteIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteId(id: string): string[] {
  const current = loadFavoriteIds();
  const next = current.includes(id) ? current.filter((f) => f !== id) : [...current, id];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // localStorage indisponível (modo privado/cota cheia) — segue sem persistir
  }
  return next;
}
