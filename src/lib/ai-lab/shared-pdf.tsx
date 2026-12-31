// Peças reutilizadas pelos documentos PDF do Festina AI Lab (diagnóstico
// de maturidade, calculadora de ROI) — mesmo espírito de
// src/lib/festina-tools/shared-pdf.tsx, cabeçalho/rodapé/estilos próprios
// porque o logo e o texto do rodapé são deste produto, não do outro.
import { StyleSheet, View, Text, Image } from "@react-pdf/renderer";
import { AI_LAB_LOGO_URL } from "@/lib/brand-logos";

const NAVY = "#0d1b2a";
const BRAND_BLUE = "#315e9c";
const GOLD = "#c89a4a";
const SURFACE = "#f0f4f8";

export const pdfStyles = StyleSheet.create({
  page: { padding: 32, fontSize: 9.5, color: NAVY, fontFamily: "Helvetica" },
  headerBand: {
    backgroundColor: NAVY,
    marginHorizontal: -32,
    marginTop: -32,
    paddingHorizontal: 32,
    paddingVertical: 18,
    marginBottom: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoChip: { backgroundColor: "#ffffff", borderRadius: 6, paddingVertical: 6, paddingHorizontal: 10 },
  logoImage: { width: 90, height: 30, objectFit: "contain" },
  docTitle: { color: "#ffffff", fontSize: 12, fontFamily: "Helvetica-Bold", textAlign: "right" },
  section: { marginBottom: 14 },
  sectionTitle: { fontSize: 10, fontFamily: "Helvetica-Bold", color: BRAND_BLUE, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  twoCol: { flexDirection: "row", gap: 24 },
  col: { flex: 1 },
  label: { fontSize: 8, color: "#5f6e84" },
  value: { fontSize: 9.5, marginBottom: 4 },
  table: { borderTop: `1px solid #c7d2e0`, borderLeft: `1px solid #c7d2e0` },
  tableHeaderRow: { flexDirection: "row", backgroundColor: SURFACE },
  tableRow: { flexDirection: "row" },
  tableCell: { padding: 5, fontSize: 8.5, borderRight: `1px solid #c7d2e0`, borderBottom: `1px solid #c7d2e0` },
  tableHeaderCell: { padding: 5, fontSize: 8, fontFamily: "Helvetica-Bold", color: BRAND_BLUE, borderRight: `1px solid #c7d2e0`, borderBottom: `1px solid #c7d2e0` },
  scoreBox: { backgroundColor: SURFACE, borderRadius: 6, padding: 14, marginBottom: 14, alignItems: "center" },
  scoreValue: { fontSize: 28, fontFamily: "Helvetica-Bold", color: BRAND_BLUE },
  scoreLevel: { fontSize: 11, fontFamily: "Helvetica-Bold", color: NAVY, marginTop: 2 },
  barRow: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  barLabel: { fontSize: 8.5, width: 140 },
  barTrack: { flex: 1, height: 8, backgroundColor: "#e3e8ef", borderRadius: 4, marginHorizontal: 8 },
  barFill: { height: 8, backgroundColor: BRAND_BLUE, borderRadius: 4 },
  barValue: { fontSize: 8.5, width: 24, textAlign: "right" },
  disclaimer: { fontSize: 7.5, color: "#8a97a8", marginTop: 10, lineHeight: 1.4 },
  footer: { position: "absolute", bottom: 20, left: 32, right: 32, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: "#8a97a8", borderTop: "1px solid #e3e8ef", paddingTop: 6 },
});

export function PdfHeader({ docTitle }: { docTitle: string }) {
  return (
    <View style={pdfStyles.headerBand}>
      <View style={pdfStyles.logoChip}>
        <Image src={AI_LAB_LOGO_URL} style={pdfStyles.logoImage} />
      </View>
      <Text style={pdfStyles.docTitle}>{docTitle}</Text>
    </View>
  );
}

export function PdfFooter() {
  return (
    <View style={pdfStyles.footer} fixed>
      <Text>Gerado gratuitamente em grupofestina.com.br/laboratorio-ia — não envia dados a nenhum servidor</Text>
      <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
    </View>
  );
}

export function formatDateBR(date: Date): string {
  return date.toLocaleDateString("pt-BR");
}

export { BRAND_BLUE, GOLD, NAVY };
