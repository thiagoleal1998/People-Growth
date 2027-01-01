"use client";

// Renderizado 100% no navegador via @react-pdf/renderer (mesmo padrão do
// Festina Tools — ver ExportPdfButton.tsx/shared-pdf.tsx — nenhum PDF é
// gerado no servidor neste projeto). Os dados já vêm prontos e
// verificados do servidor (POST /api/academy/certificate,
// src/lib/academy/certificate.ts); este componente só desenha.
import { Document, Page, View, Text, Image, Font, StyleSheet } from "@react-pdf/renderer";
import { ACADEMY_LOGO_URL } from "@/lib/brand-logos";
import type { CertificateData } from "@/lib/academy/certificate-types";

Font.register({
  family: "DancingScript",
  src: "https://fonts.gstatic.com/s/dancingscript/v29/If2cXTr6YS-zF4S-kcSWSVi_sxjsohD9F50Ruu7B1i0HTQ.ttf",
});

const NAVY = "#0d1b2a";

const styles = StyleSheet.create({
  page: { padding: 48, fontFamily: "Helvetica", color: NAVY },
  border: { position: "absolute", top: 18, left: 18, right: 18, bottom: 18, border: "2px solid" },
  logo: { width: 150, height: 50, objectFit: "contain", alignSelf: "center", marginBottom: 18 },
  eyebrow: { fontSize: 10, textAlign: "center", textTransform: "uppercase", letterSpacing: 2, color: "#5f6e84", marginBottom: 8 },
  title: { fontSize: 26, fontFamily: "Helvetica-Bold", textAlign: "center", marginBottom: 22 },
  body: { fontSize: 13, lineHeight: 1.7, textAlign: "center", color: "#2a3a4f", marginHorizontal: 40 },
  studentName: { fontFamily: "DancingScript", fontSize: 34, textAlign: "center", marginTop: 14, marginBottom: 14 },
  meta: { fontSize: 9.5, textAlign: "center", color: "#5f6e84", marginBottom: 28 },
  signatureRow: { flexDirection: "row", justifyContent: "center", gap: 48, marginTop: "auto" },
  signatureCol: { alignItems: "center", width: 170 },
  signatureImage: { width: 110, height: 40, objectFit: "contain", marginBottom: 2 },
  signatureImagePlaceholder: { height: 42 },
  signatureLine: { borderTop: "1px solid #b8c2d0", width: "100%", paddingTop: 5 },
  signatureName: { fontSize: 10.5, fontFamily: "Helvetica-Bold", textAlign: "center" },
  signatureRole: { fontSize: 8.5, color: "#5f6e84", textAlign: "center", marginTop: 1 },
});

export function CertificatePdf({ certificate }: { certificate: CertificateData }) {
  return (
    <Document title={certificate.title}>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={[styles.border, { borderColor: certificate.accentColor }]} />
        <Image src={ACADEMY_LOGO_URL} style={styles.logo} />
        <Text style={styles.eyebrow}>Festina Academy</Text>
        <Text style={styles.title}>{certificate.title}</Text>
        <Text style={styles.body}>{certificate.body}</Text>
        <Text style={styles.studentName}>{certificate.studentName}</Text>
        <Text style={styles.meta}>
          {certificate.courseTitle}
          {certificate.hoursLabel ? ` · ${certificate.hoursLabel}` : ""} · {certificate.issuedAtLabel}
        </Text>

        <View style={styles.signatureRow}>
          {certificate.signers.map((signer) => (
            <View key={signer.role} style={styles.signatureCol}>
              {signer.signatureUrl ? (
                <Image src={signer.signatureUrl} style={styles.signatureImage} />
              ) : (
                <View style={styles.signatureImagePlaceholder} />
              )}
              <View style={styles.signatureLine}>
                <Text style={styles.signatureName}>{signer.name}</Text>
                <Text style={styles.signatureRole}>{signer.roleLabel}</Text>
              </View>
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );
}
