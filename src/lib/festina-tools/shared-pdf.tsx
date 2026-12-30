// Peças reutilizadas pelos 3 documentos PDF do Festina Tools (orçamento,
// ordem de serviço, relatório fotográfico) — cabeçalho, rodapé e estilos
// de tabela, para não repetir a mesma definição 3 vezes. Sem logo real
// ainda (ver plano) — cabeçalho usa só um wordmark em texto, nas cores da
// marca; trocar por <Image src={logoUrl} /> assim que houver um arquivo
// real, mesmo padrão de src/lib/brand-logos.ts.
import { StyleSheet, View, Text } from "@react-pdf/renderer";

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
  wordmark: { color: "#ffffff", fontSize: 14, fontFamily: "Helvetica-Bold" },
  wordmarkAccent: { color: GOLD },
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
  totalsBox: { alignSelf: "flex-end", width: 220, marginTop: 10 },
  totalsRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  totalsLabel: { fontSize: 9 },
  totalsValue: { fontSize: 9, fontFamily: "Helvetica-Bold" },
  grandTotalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, marginTop: 4, borderTop: `1px solid ${NAVY}` },
  grandTotalLabel: { fontSize: 10.5, fontFamily: "Helvetica-Bold" },
  grandTotalValue: { fontSize: 10.5, fontFamily: "Helvetica-Bold", color: BRAND_BLUE },
  footer: { position: "absolute", bottom: 20, left: 32, right: 32, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: "#8a97a8", borderTop: "1px solid #e3e8ef", paddingTop: 6 },
  photoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  photoCard: { width: "47%", marginBottom: 10 },
  photo: { width: "100%", height: 150, objectFit: "cover", borderRadius: 4 },
  photoCaption: { fontSize: 8, marginTop: 4, color: "#39485f" },
});

export function PdfHeader({ docTitle }: { docTitle: string }) {
  return (
    <View style={pdfStyles.headerBand}>
      <Text style={pdfStyles.wordmark}>
        Festina <Text style={pdfStyles.wordmarkAccent}>Tools</Text>
      </Text>
      <Text style={pdfStyles.docTitle}>{docTitle}</Text>
    </View>
  );
}

export function PdfFooter() {
  return (
    <View style={pdfStyles.footer} fixed>
      <Text>Gerado gratuitamente em grupofestina.com.br/festina-tools — não envia dados a nenhum servidor</Text>
      <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
    </View>
  );
}

export function formatCurrencyBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number.isFinite(value) ? value : 0);
}

export function formatDateBR(date: Date): string {
  return date.toLocaleDateString("pt-BR");
}
