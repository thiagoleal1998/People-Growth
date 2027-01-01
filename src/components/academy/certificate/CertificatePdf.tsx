"use client";

// Renderizado 100% no navegador via @react-pdf/renderer (mesmo padrão do
// Festina Tools — ver ExportPdfButton.tsx/shared-pdf.tsx — nenhum PDF é
// gerado no servidor neste projeto). Os dados já vêm prontos e
// verificados do servidor (POST /api/academy/certificate,
// src/lib/academy/certificate.ts); este componente só desenha.
//
// Moldura dupla + selo de fita desenhados via primitivas Svg do próprio
// @react-pdf/renderer (Rect/Circle/Polygon/Line) — sem depender de uma
// imagem de fundo pronta, então o visual acompanha a cor de destaque que
// o admin escolhe em /admin/academy/certificados.
import { Document, Page, View, Text, Image, Font, StyleSheet, Svg, Circle, Line } from "@react-pdf/renderer";
import { ACADEMY_LOGO_URL } from "@/lib/brand-logos";
import type { CertificateData } from "@/lib/academy/certificate-types";

Font.register({
  family: "DancingScript",
  src: "https://fonts.gstatic.com/s/dancingscript/v29/If2cXTr6YS-zF4S-kcSWSVi_sxjsohD9F50Ruu7B1i0HTQ.ttf",
});

const NAVY = "#0d1b2a";
const GOLD = "#C9A227";

const styles = StyleSheet.create({
  page: { paddingVertical: 52, paddingHorizontal: 60, fontFamily: "Helvetica", color: NAVY },
  // Moldura dupla com View (não Svg) — um Svg do tamanho da página inteira
  // confundiu a paginação do @react-pdf/renderer (ele tentava encaixar a
  // altura total antes de aplicar position:absolute e gerava uma página
  // em branco). View com position:absolute não tem esse problema, é o
  // mesmo mecanismo que já funcionava na moldura simples anterior.
  outerBorder: { position: "absolute", top: 16, left: 16, right: 16, bottom: 16, borderWidth: 2.5, borderStyle: "solid" },
  innerBorder: { position: "absolute", top: 24, left: 24, right: 24, bottom: 24, borderWidth: 0.75, borderStyle: "solid", borderColor: GOLD },
  cornerDot: { position: "absolute", width: 7, height: 7, borderRadius: 3.5, backgroundColor: GOLD },
  logo: { width: 150, height: 50, objectFit: "contain", alignSelf: "center", marginBottom: 18 },
  title: { fontSize: 30, fontFamily: "Times-Bold", textAlign: "center", textTransform: "uppercase", letterSpacing: 1 },
  rule: { alignSelf: "center", marginTop: 10, marginBottom: 22 },
  body: { fontSize: 12.5, lineHeight: 1.7, textAlign: "center", color: "#2a3a4f", marginHorizontal: 60 },
  studentName: { fontFamily: "DancingScript", fontSize: 36, textAlign: "center", marginTop: 12, marginBottom: 10 },
  meta: { fontSize: 9.5, textAlign: "center", color: "#5f6e84", marginBottom: 32 },
  signatureRow: { flexDirection: "row", justifyContent: "center", gap: 48, marginTop: "auto" },
  signatureCol: { alignItems: "center", width: 170 },
  signatureImage: { width: 110, height: 40, objectFit: "contain", marginBottom: 2 },
  // Assinatura "simulada" (nome em fonte cursiva) quando o colunista ainda
  // não tem uma imagem de assinatura cadastrada (/admin/colunistas) — pra
  // nunca deixar o espaço em branco.
  signatureFallback: { fontFamily: "DancingScript", fontSize: 20, color: "#2a3a4f", height: 40, textAlign: "center" },
  signatureName: { fontSize: 10.5, fontFamily: "Helvetica-Bold", textAlign: "center" },
  signatureRole: { fontSize: 8.5, color: "#5f6e84", textAlign: "center", marginTop: 1 },
});

function BorderFrame({ accentColor }: { accentColor: string }) {
  return (
    <>
      <View style={[styles.outerBorder, { borderColor: accentColor }]} />
      <View style={styles.innerBorder} />
      <View style={[styles.cornerDot, { top: 20.5, left: 20.5 }]} />
      <View style={[styles.cornerDot, { top: 20.5, right: 20.5 }]} />
      <View style={[styles.cornerDot, { bottom: 20.5, left: 20.5 }]} />
      <View style={[styles.cornerDot, { bottom: 20.5, right: 20.5 }]} />
    </>
  );
}

export function CertificatePdf({ certificate }: { certificate: CertificateData }) {
  return (
    <Document title={certificate.title}>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <BorderFrame accentColor={certificate.accentColor} />
        <Image src={ACADEMY_LOGO_URL} style={styles.logo} />
        <Text style={styles.title}>{certificate.title}</Text>
        <Svg width={220} height={6} style={styles.rule}>
          <Line x1={0} y1={3} x2={94} y2={3} stroke={GOLD} strokeWidth={1.5} />
          <Circle cx={110} cy={3} r={3} fill={GOLD} />
          <Line x1={126} y1={3} x2={220} y2={3} stroke={GOLD} strokeWidth={1.5} />
        </Svg>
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
                <Text style={styles.signatureFallback}>{signer.name}</Text>
              )}
              <Svg width={170} height={2} style={{ marginBottom: 4 }}>
                <Line x1={0} y1={1} x2={170} y2={1} stroke={GOLD} strokeWidth={1} />
              </Svg>
              <Text style={styles.signatureName}>{signer.name}</Text>
              <Text style={styles.signatureRole}>{signer.roleLabel}</Text>
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );
}
