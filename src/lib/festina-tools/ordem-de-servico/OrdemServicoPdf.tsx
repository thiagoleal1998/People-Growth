import { Document, Page, View, Text, Image } from "@react-pdf/renderer";
import type { CompanyProfile } from "../company-profile";
import { pdfStyles, PdfHeader, PdfFooter, formatDateBR } from "../shared-pdf";
import type { OrdemServicoData } from "./types";

export function OrdemServicoPdf({ company, data }: { company: CompanyProfile; data: OrdemServicoData }) {
  return (
    <Document title="Ordem de Serviço">
      <Page size="A4" style={pdfStyles.page}>
        <PdfHeader docTitle="ORDEM DE SERVIÇO" />

        <View style={pdfStyles.twoCol}>
          <View style={pdfStyles.col}>
            <Text style={pdfStyles.sectionTitle}>Prestador</Text>
            {company.logoDataUrl && <Image src={company.logoDataUrl} style={{ width: 90, height: 36, objectFit: "contain", marginBottom: 6 }} />}
            <Text style={pdfStyles.value}>{company.name || "Sua empresa"}</Text>
            {!!company.document && <Text style={pdfStyles.value}>{company.document}</Text>}
            {!!company.address && <Text style={pdfStyles.value}>{company.address}</Text>}
            {!!company.phone && <Text style={pdfStyles.value}>{company.phone}</Text>}
          </View>
          <View style={pdfStyles.col}>
            <Text style={pdfStyles.sectionTitle}>Cliente</Text>
            <Text style={pdfStyles.value}>{data.clientName || "Cliente"}</Text>
            {!!data.clientDocument && <Text style={pdfStyles.value}>{data.clientDocument}</Text>}
            {!!data.clientContact && <Text style={pdfStyles.value}>{data.clientContact}</Text>}
            <Text style={pdfStyles.label}>Emitido em {formatDateBR(new Date())}</Text>
            {!!data.deadline && <Text style={pdfStyles.label}>Prazo: {data.deadline}</Text>}
          </View>
        </View>

        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>Descrição do serviço</Text>
          <Text style={pdfStyles.value}>{data.serviceDescription || "—"}</Text>
        </View>

        {!!data.materials && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>Materiais utilizados</Text>
            <Text style={pdfStyles.value}>{data.materials}</Text>
          </View>
        )}

        {!!data.responsible && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>Responsável técnico</Text>
            <Text style={pdfStyles.value}>{data.responsible}</Text>
          </View>
        )}

        {!!data.notes && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>Observações</Text>
            <Text style={pdfStyles.value}>{data.notes}</Text>
          </View>
        )}

        <View style={[pdfStyles.twoCol, { marginTop: 30 }]}>
          <View style={pdfStyles.col}>
            <Text style={{ borderTop: "1px solid #39485f", paddingTop: 4, fontSize: 8, textAlign: "center" }}>Assinatura do prestador</Text>
          </View>
          <View style={pdfStyles.col}>
            <Text style={{ borderTop: "1px solid #39485f", paddingTop: 4, fontSize: 8, textAlign: "center" }}>Assinatura do cliente</Text>
          </View>
        </View>

        <PdfFooter />
      </Page>
    </Document>
  );
}
