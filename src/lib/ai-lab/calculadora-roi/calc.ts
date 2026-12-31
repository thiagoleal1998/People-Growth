// Cálculo 100% client-side e em função pura — nada é enviado a nenhum
// servidor. O briefing do Festina AI Lab exige explicitamente distinguir
// "capacidade produtiva liberada" (horas) de "economia de caixa de fato"
// (R$) e não apresentar as estimativas como lucro/retorno garantido — daí
// o campo capacityUtilizationPct (nem toda hora liberada vira valor
// realizável) e o texto de disclaimer fixo no componente/PDF.

export type RoiInputs = {
  headcount: number;
  hoursSavedPerPersonPerDay: number;
  businessDaysPerMonth: number;
  hourlyCost: number;
  implementationCost: number;
  monthlyMaintenanceCost: number;
  capacityUtilizationPct: number; // 0-100
};

export const EMPTY_ROI_INPUTS: RoiInputs = {
  headcount: 1,
  hoursSavedPerPersonPerDay: 0,
  businessDaysPerMonth: 22,
  hourlyCost: 0,
  implementationCost: 0,
  monthlyMaintenanceCost: 0,
  capacityUtilizationPct: 70,
};

export type RoiResult = {
  totalMonthlyHoursFreed: number; // capacidade bruta liberada
  usableMonthlyHoursFreed: number; // capacidade realmente aproveitável
  monthlyGrossValue: number; // R$ — valor estimado da capacidade aproveitável
  monthlyNetBenefit: number; // R$ — já descontando manutenção mensal
  annualGrossValue: number;
  annualNetBenefitFirstYear: number; // já descontando o custo de implantação
  paybackMonths: number | null; // null quando não há custo de implantação ou não há benefício positivo
};

export function computeRoi(inputs: RoiInputs): RoiResult {
  const totalMonthlyHoursFreed = inputs.headcount * inputs.hoursSavedPerPersonPerDay * inputs.businessDaysPerMonth;
  const usableMonthlyHoursFreed = totalMonthlyHoursFreed * (inputs.capacityUtilizationPct / 100);
  const monthlyGrossValue = usableMonthlyHoursFreed * inputs.hourlyCost;
  const monthlyNetBenefit = monthlyGrossValue - inputs.monthlyMaintenanceCost;
  const annualGrossValue = monthlyGrossValue * 12;
  const annualNetBenefitFirstYear = monthlyNetBenefit * 12 - inputs.implementationCost;
  const paybackMonths = inputs.implementationCost > 0 && monthlyNetBenefit > 0 ? Math.round((inputs.implementationCost / monthlyNetBenefit) * 10) / 10 : null;

  return { totalMonthlyHoursFreed, usableMonthlyHoursFreed, monthlyGrossValue, monthlyNetBenefit, annualGrossValue, annualNetBenefitFirstYear, paybackMonths };
}
