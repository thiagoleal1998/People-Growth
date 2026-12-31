// Scoring 100% client-side e em função pura — o briefing do Festina AI Lab
// exige que o Diagnóstico de Maturidade seja gratuito e não exija cadastro
// obrigatório para ver o resultado (diferente do Diagnóstico de Liderança
// existente em src/lib/leadership-assessment.ts, que exige nome+e-mail
// antes de revelar a pontuação — aqui o cálculo roda no navegador e o
// resultado aparece na hora; contato comercial é só um CTA opcional
// depois).

export type DimensionKey =
  | "processes"
  | "repetitiveTasks"
  | "digitalMaturity"
  | "dataQuality"
  | "systemsIntegration"
  | "teamCapability"
  | "governance"
  | "security"
  | "automationPotential";

export const DIMENSIONS: DimensionKey[] = [
  "processes",
  "repetitiveTasks",
  "digitalMaturity",
  "dataQuality",
  "systemsIntegration",
  "teamCapability",
  "governance",
  "security",
  "automationPotential",
];

// 0 a 4 (escala tipo Likert: discordo totalmente -> concordo totalmente)
export type DimensionRatings = Partial<Record<DimensionKey, number>>;

export type MaturityLevel = "initial" | "emerging" | "developing" | "advanced";

export function levelForScore(score: number): MaturityLevel {
  if (score < 1.2) return "initial";
  if (score < 2.4) return "emerging";
  if (score < 3.2) return "developing";
  return "advanced";
}

export type MaturityResult = {
  overallScore: number; // 0-4
  level: MaturityLevel;
  dimensionScores: Record<DimensionKey, number>;
  weakestDimensions: DimensionKey[]; // até 3, pontuação mais baixa
};

export function computeMaturity(ratings: DimensionRatings): MaturityResult {
  const dimensionScores = Object.fromEntries(DIMENSIONS.map((d) => [d, ratings[d] ?? 0])) as Record<DimensionKey, number>;
  const values = Object.values(dimensionScores);
  const overallScore = Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 100) / 100;
  const weakestDimensions = [...DIMENSIONS].sort((a, b) => dimensionScores[a] - dimensionScores[b]).slice(0, 3);
  return { overallScore, level: levelForScore(overallScore), dimensionScores, weakestDimensions };
}
