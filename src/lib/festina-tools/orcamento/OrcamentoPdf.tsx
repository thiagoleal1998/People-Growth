import { Document, Page, View, Text, Image } from "@react-pdf/renderer";
import type { CompanyProfile } from "../company-profile";
import { pdfStyles, PdfHeader, PdfFooter, formatCurrencyBRL, formatDateBR } from "../shared-pdf";
import { type OrcamentoData, orcamentoSubtotal, orcamentoTotal } from "./types";

export function OrcamentoPdf({ company, data }: { company: CompanyProfile; data: OrcamentoData }) {
  const subtotal = orcamentoSubtotal(data.items);
  const total = orcamentoTotal(data);
  const discountValue = subtotal - total;

  return (
    <Document title="Orçamento">
      <Page size="A4" style={pdfStyles.page}>
        <PdfHeader docTitle="ORÇAMENTO" />

        <View style={pdfStyles.twoCol}>
          <View style={pdfStyles.col}>
            <Text style={pdfStyles.sectionTitle}>De</Text>
            {company.logoDataUrl && <Image src={company.logoDataUrl} style={{ width: 90, height: 36, objectFit: "contain", marginBottom: 6 }} />}
            <Text style={pdfStyles.value}>{company.name || "Sua empresa"}</Text>
            {!!company.document && <Text style={pdfStyles.value}>{company.document}</Text>}
            {!!company.address && <Text style={pdfStyles.value}>{company.address}</Text>}
            {!!company.email && <Text style={pdfStyles.value}>{company.email}</Text>}
            {!!company.phone && <Text style={pdfStyles.value}>{company.phone}</Text>}
          </View>
          <View style={pdfStyles.col}>
            <Text style={pdfStyles.sectionTitle}>Para</Text>
            <Text style={pdfStyles.value}>{data.clientName || "Cliente"}</Text>
            {!!data.clientDocument && <Text style={pdfStyles.value}>{data.clientDocument}</Text>}
            {!!data.clientContact && <Text style={pdfStyles.value}>{data.clientContact}</Text>}
            <Text style={pdfStyles.label}>Emitido em {formatDateBR(new Date())}</Text>
            <Text style={pdfStyles.label}>Válido por {data.validityDays} dias</Text>
          </View>
        </View>

        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>Itens</Text>
          <View style={pdfStyles.table}>
            <View style={pdfStyles.tableHeaderRow}>
              <Text style={[pdfStyles.tableHeaderCell, { flex: 3 }]}>Descrição</Text>
              <Text style={[pdfStyles.tableHeaderCell, { flex: 1, textAlign: "right" }]}>Qtd.</Text>
              <Text style={[pdfStyles.tableHeaderCell, { flex: 1.3, textAlign: "right" }]}>Valor unit.</Text>
              <Text style={[pdfStyles.tableHeaderCell, { flex: 1.3, textAlign: "right" }]}>Total</Text>
            </View>
            {data.items.map((item) => (
              <View key={item.id} style={pdfStyles.tableRow}>
                <Text style={[pdfStyles.tableCell, { flex: 3 }]}>{item.description || "—"}</Text>
                <Text style={[pdfStyles.tableCell, { flex: 1, textAlign: "right" }]}>{item.quantity}</Text>
                <Text style={[pdfStyles.tableCell, { flex: 1.3, textAlign: "right" }]}>{formatCurrencyBRL(item.unitPrice)}</Text>
                <Text style={[pdfStyles.tableCell, { flex: 1.3, textAlign: "right" }]}>{formatCurrencyBRL(item.quantity * item.unitPrice)}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={pdfStyles.totalsBox}>
          <View style={pdfStyles.totalsRow}>
            <Text style={pdfStyles.totalsLabel}>Subtotal</Text>
            <Text style={pdfStyles.totalsValue}>{formatCurrencyBRL(subtotal)}</Text>
          </View>
          {data.discountPercent > 0 && (
            <View style={pdfStyles.totalsRow}>
              <Text style={pdfStyles.totalsLabel}>Desconto ({data.discountPercent}%)</Text>
              <Text style={pdfStyles.totalsValue}>-{formatCurrencyBRL(discountValue)}</Text>
            </View>
          )}
          <View style={pdfStyles.grandTotalRow}>
            <Text style={pdfStyles.grandTotalLabel}>Total</Text>
            <Text style={pdfStyles.grandTotalValue}>{formatCurrencyBRL(total)}</Text>
          </View>
        </View>

        {(!!data.paymentTerms || !!data.notes) && (
          <View style={pdfStyles.section}>
            {!!data.paymentTerms && (
              <>
                <Text style={pdfStyles.sectionTitle}>Condições de pagamento</Text>
                <Text style={pdfStyles.value}>{data.paymentTerms}</Text>
              </>
            )}
            {!!data.notes && (
              <>
                <Text style={pdfStyles.sectionTitle}>Observações</Text>
                <Text style={pdfStyles.value}>{data.notes}</Text>
              </>
            )}
          </View>
        )}

        <PdfFooter />
      </Page>
    </Document>
  );
}
