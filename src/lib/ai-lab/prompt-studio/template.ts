import type { PromptStudioData } from "./types";

// Função pura: monta o texto final do prompt a partir dos campos
// estruturados — nenhuma chamada a API de IA, só template de texto.
// Cada seção só entra no resultado se o campo correspondente foi
// preenchido, pra não gerar um prompt cheio de linhas vazias.
export function buildPrompt(data: PromptStudioData): string {
  const lines: string[] = [];

  if (data.aiPersona.trim()) lines.push(`Você é ${data.aiPersona.trim()}.`);
  if (data.role.trim()) lines.push(`Papel/função: ${data.role.trim()}.`);
  if (data.goal.trim()) lines.push(`\nObjetivo: ${data.goal.trim()}`);
  if (data.audience.trim()) lines.push(`Público-alvo: ${data.audience.trim()}`);
  if (data.context.trim()) lines.push(`\nContexto:\n${data.context.trim()}`);
  if (data.tone.trim()) lines.push(`\nTom de voz: ${data.tone.trim()}`);
  if (data.outputFormat.trim()) lines.push(`Formato de saída: ${data.outputFormat.trim()}`);
  if (data.constraints.trim()) lines.push(`\nRestrições:\n${data.constraints.trim()}`);
  if (data.qualityCriteria.trim()) lines.push(`\nCritérios de qualidade:\n${data.qualityCriteria.trim()}`);
  if (data.targetTool.trim()) lines.push(`\n(Prompt pensado para uso em: ${data.targetTool.trim()})`);

  return lines.join("\n");
}
