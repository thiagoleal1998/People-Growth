import { Document, Page, View, Text } from "@react-pdf/renderer";
import { pdfStyles, PdfHeader, PdfFooter, formatDateBR } from "../shared-pdf";

export type DiagnosticoPdfData = {
  overallScore: number; // 0-4
  levelLabel: string;
  dimensionRows: { label: string; score: number }[]; // score 0-4
  recommendations: string[];
};

export function DiagnosticoPdf({ overallScore, levelLabel, dimensionRows, recommendations }: DiagnosticoPdfData) {
  return (
    <Document title="Diagnóstico de Maturidade em IA">
      <Page size="A4" style={pdfStyles.page}>
        <PdfHeader docTitle="DIAGNÓSTICO DE MATURIDADE EM IA" />

        <Text style={pdfStyles.label}>Gerado em {formatDateBR(new Date())}</Text>

        <View style={pdfStyles.scoreBox}>
          <Text style={pdfStyles.scoreValue}>{overallScore.toFixed(1)} / 4.0</Text>
          <Text style={pdfStyles.scoreLevel}>{levelLabel}</Text>
        </View>

        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>Pontuação por dimensão</Text>
          {dimensionRows.map((row) => (
            <View key={row.label} style={pdfStyles.barRow}>
              <Text style={pdfStyles.barLabel}>{row.label}</Text>
              <View style={pdfStyles.barTrack}>
                <View style={[pdfStyles.barFill, { width: `${(row.score / 4) * 100}%` }]} />
              </View>
              <Text style={pdfStyles.barValue}>{row.score.toFixed(1)}</Text>
            </View>
          ))}
        </View>

        {recommendations.length > 0 && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>Pontos de atenção e recomendações</Text>
            {recommendations.map((rec) => (
              <Text key={rec} style={[pdfStyles.value, { marginBottom: 6 }]}>• {rec}</Text>
            ))}
          </View>
        )}

        <Text style={pdfStyles.disclaimer}>
          Este diagnóstico é uma autoavaliação baseada nas respostas fornecidas, com fins educacionais e de
          orientação inicial — não substitui uma análise aprofundada feita por um especialista. As pontuações e
          recomendações não constituem garantia de resultado.
        </Text>

        <PdfFooter />
      </Page>
    </Document>
  );
}
