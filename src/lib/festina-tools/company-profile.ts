// Dados da empresa do visitante (nome, documento, contato, logo em
// base64) — persistidos só no navegador, nunca enviados ao servidor. Sem
// conta de usuário nas ferramentas do Festina Tools, isso é o que evita o
// visitante ter que redigitar os mesmos dados toda vez que abre uma
// ferramenta diferente (ver "reaproveitar dados do orçamento" na Ordem de
// Serviço, que usa a mesma chave de forma mais específica).
export type CompanyProfile = {
  name: string;
  document: string; // CNPJ/CPF, formato livre
  email: string;
  phone: string;
  address: string;
  logoDataUrl: string | null;
};

export const EMPTY_COMPANY_PROFILE: CompanyProfile = {
  name: "",
  document: "",
  email: "",
  phone: "",
  address: "",
  logoDataUrl: null,
};

const STORAGE_KEY = "festina-tools:company-profile";

export function loadCompanyProfile(): CompanyProfile {
  if (typeof window === "undefined") return EMPTY_COMPANY_PROFILE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_COMPANY_PROFILE;
    return { ...EMPTY_COMPANY_PROFILE, ...(JSON.parse(raw) as Partial<CompanyProfile>) };
  } catch {
    return EMPTY_COMPANY_PROFILE;
  }
}

export function saveCompanyProfile(profile: CompanyProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // localStorage indisponível (modo privado/cota cheia) — segue sem persistir
  }
}

// Converte um <input type="file"> de imagem para um data URL, para
// guardar a logo junto do resto do perfil (também só no navegador).
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
