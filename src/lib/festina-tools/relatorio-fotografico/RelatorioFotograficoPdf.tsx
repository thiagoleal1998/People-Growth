import { Document, Page, View, Text, Image } from "@react-pdf/renderer";
import type { CompanyProfile } from "../company-profile";
import { pdfStyles, PdfHeader, PdfFooter, formatDateBR } from "../shared-pdf";
import { PHOTO_GROUP_LABELS, type RelatorioFotograficoData } from "./types";

export function RelatorioFotograficoPdf({ company, data }: { company: CompanyProfile; data: RelatorioFotograficoData }) {
  const groups: ("antes" | "depois" | "geral")[] = ["antes", "depois", "geral"];
  const photosByGroup = groups.map((g) => ({ group: g, photos: data.photos.filter((p) => p.group === g) })).filter((g) => g.photos.length > 0);

  return (
    <Document title="Relatório Fotográfico">
      <Page size="A4" style={pdfStyles.page} wrap>
        <PdfHeader docTitle="RELATÓRIO FOTOGRÁFICO" />

        <View style={pdfStyles.twoCol}>
          <View style={pdfStyles.col}>
            <Text style={pdfStyles.sectionTitle}>Executado por</Text>
            {company.logoDataUrl && <Image src={company.logoDataUrl} style={{ width: 90, height: 36, objectFit: "contain", marginBottom: 6 }} />}
            <Text style={pdfStyles.value}>{company.name || "Sua empresa"}</Text>
            {!!company.document && <Text style={pdfStyles.value}>{company.document}</Text>}
            {!!company.address && <Text style={pdfStyles.value}>{company.address}</Text>}
            {!!company.phone && <Text style={pdfStyles.value}>{company.phone}</Text>}
          </View>
          <View style={pdfStyles.col}>
            <Text style={pdfStyles.sectionTitle}>Cliente / Local</Text>
            <Text style={pdfStyles.value}>{data.clientName || "—"}</Text>
            {!!data.siteLocation && <Text style={pdfStyles.value}>{data.siteLocation}</Text>}
            <Text style={pdfStyles.label}>Data: {data.reportDate || formatDateBR(new Date())}</Text>
          </View>
        </View>

        {photosByGroup.map(({ group, photos }) => (
          <View key={group} style={pdfStyles.section} wrap>
            <Text style={pdfStyles.sectionTitle}>{PHOTO_GROUP_LABELS[group]}</Text>
            <View style={pdfStyles.photoGrid}>
              {photos.map((photo) => (
                <View key={photo.id} style={pdfStyles.photoCard} wrap={false}>
                  <Image src={photo.dataUrl} style={pdfStyles.photo} />
                  {!!photo.caption && <Text style={pdfStyles.photoCaption}>{photo.caption}</Text>}
                </View>
              ))}
            </View>
          </View>
        ))}

        {!!data.notes && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>Observações</Text>
            <Text style={pdfStyles.value}>{data.notes}</Text>
          </View>
        )}

        <PdfFooter />
      </Page>
    </Document>
  );
}
