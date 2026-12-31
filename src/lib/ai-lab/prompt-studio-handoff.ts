// "Usar no Prompt Studio" (Biblioteca de Prompts) — sem conta de usuário
// nem backend, o handoff entre as duas ferramentas é só isso: grava o
// texto do prompt escolhido no sessionStorage, o Prompt Studio lê uma vez
// ao montar e limpa a chave em seguida. Mesmo espírito de
// LAST_ORCAMENTO_KEY em src/lib/festina-tools/orcamento/OrcamentoTool.tsx.
const HANDOFF_KEY = "ai-lab:prompt-studio:prefill-context";

export function sendPromptToStudio(promptBody: string): void {
  try {
    window.sessionStorage.setItem(HANDOFF_KEY, promptBody);
  } catch {
    // sessionStorage indisponível — o Prompt Studio simplesmente abre vazio
  }
}

export function consumePromptStudioPrefill(): string | null {
  try {
    const value = window.sessionStorage.getItem(HANDOFF_KEY);
    if (value) window.sessionStorage.removeItem(HANDOFF_KEY);
    return value;
  } catch {
    return null;
  }
}
