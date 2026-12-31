import { Document, Page, View, Text } from "@react-pdf/renderer";
import { pdfStyles, PdfHeader, PdfFooter, formatDateBR } from "../shared-pdf";
import type { RoiInputs, RoiResult } from "./calc";

function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number.isFinite(value) ? value : 0);
}

export function CalculadoraRoiPdf({ inputs, result }: { inputs: RoiInputs; result: RoiResult }) {
  return (
    <Document title="Calculadora de Produtividade e ROI em IA">
      <Page size="A4" style={pdfStyles.page}>
        <PdfHeader docTitle="CALCULADORA DE PRODUTIVIDADE E ROI" />

        <Text style={pdfStyles.label}>Gerado em {formatDateBR(new Date())}</Text>

        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>Premissas informadas</Text>
          <View style={pdfStyles.twoCol}>
            <View style={pdfStyles.col}>
              <Text style={pdfStyles.label}>Colaboradores envolvidos</Text>
              <Text style={pdfStyles.value}>{inputs.headcount}</Text>
              <Text style={pdfStyles.label}>Horas economizadas por pessoa/dia</Text>
              <Text style={pdfStyles.value}>{inputs.hoursSavedPerPersonPerDay}h</Text>
              <Text style={pdfStyles.label}>Dias úteis considerados/mês</Text>
              <Text style={pdfStyles.value}>{inputs.businessDaysPerMonth}</Text>
            </View>
            <View style={pdfStyles.col}>
              <Text style={pdfStyles.label}>Custo-hora médio</Text>
              <Text style={pdfStyles.value}>{formatBRL(inputs.hourlyCost)}</Text>
              <Text style={pdfStyles.label}>Custo de implantação (único)</Text>
              <Text style={pdfStyles.value}>{formatBRL(inputs.implementationCost)}</Text>
              <Text style={pdfStyles.label}>Manutenção mensal</Text>
              <Text style={pdfStyles.value}>{formatBRL(inputs.monthlyMaintenanceCost)}</Text>
              <Text style={pdfStyles.label}>% da capacidade liberada realmente aproveitável</Text>
              <Text style={pdfStyles.value}>{inputs.capacityUtilizationPct}%</Text>
            </View>
          </View>
        </View>

        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>Resultado estimado</Text>
          <View style={pdfStyles.twoCol}>
            <View style={pdfStyles.col}>
              <Text style={pdfStyles.label}>Horas liberadas por mês (bruto)</Text>
              <Text style={pdfStyles.value}>{result.totalMonthlyHoursFreed.toFixed(0)}h</Text>
              <Text style={pdfStyles.label}>Horas realmente aproveitáveis/mês</Text>
              <Text style={pdfStyles.value}>{result.usableMonthlyHoursFreed.toFixed(0)}h</Text>
              <Text style={pdfStyles.label}>Valor estimado/mês</Text>
              <Text style={pdfStyles.value}>{formatBRL(result.monthlyGrossValue)}</Text>
            </View>
            <View style={pdfStyles.col}>
              <Text style={pdfStyles.label}>Benefício líquido/mês</Text>
              <Text style={pdfStyles.value}>{formatBRL(result.monthlyNetBenefit)}</Text>
              <Text style={pdfStyles.label}>Valor estimado/ano</Text>
              <Text style={pdfStyles.value}>{formatBRL(result.annualGrossValue)}</Text>
              <Text style={pdfStyles.label}>Benefício líquido no 1º ano (já descontando implantação)</Text>
              <Text style={pdfStyles.value}>{formatBRL(result.annualNetBenefitFirstYear)}</Text>
              {result.paybackMonths != null && (
                <>
                  <Text style={pdfStyles.label}>Payback estimado</Text>
                  <Text style={pdfStyles.value}>{result.paybackMonths} meses</Text>
                </>
              )}
            </View>
          </View>
        </View>

        <Text style={pdfStyles.disclaimer}>
          Estimativa baseada exclusivamente nos valores informados — não considera variações de demanda, custos
          indiretos ou riscos de implantação, e não constitui garantia de lucro, economia ou retorno financeiro.
          A diferença entre “horas liberadas” e “horas realmente aproveitáveis” reflete que nem todo tempo livre
          se converte automaticamente em valor financeiro realizado.
        </Text>

        <PdfFooter />
      </Page>
    </Document>
  );
}
