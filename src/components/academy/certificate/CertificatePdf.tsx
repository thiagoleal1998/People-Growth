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
import { Document, Page, View, Text, Image, Font, StyleSheet, Svg, Circle, Polygon, Line } from "@react-pdf/renderer";
import { ACADEMY_LOGO_URL } from "@/lib/brand-logos";
import type { CertificateData } from "@/lib/academy/certificate-types";

Font.register({
  family: "DancingScript",
  src: "https://fonts.gstatic.com/s/dancingscript/v29/If2cXTr6YS-zF4S-kcSWSVi_sxjsohD9F50Ruu7B1i0HTQ.ttf",
});

const NAVY = "#0d1b2a";
const GOLD = "#C9A227";

// Estrela de 5 pontas centrada em (35,35), raio externo 12 / interno 5 —
// pontos pré-calculados (não dá pra usar funções trigonométricas "ao
// vivo" dentro do JSX do Svg).
const STAR_POINTS =
  "35,23 37.94,31.05 46.41,31.29 39.76,36.55 42.05,44.71 35,40 27.95,44.71 30.24,36.55 23.59,31.29 32.06,30.96";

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
  logo: { width: 140, height: 46, objectFit: "contain", alignSelf: "center", marginBottom: 10 },
  eyebrow: { fontSize: 10.5, textAlign: "center", textTransform: "uppercase", letterSpacing: 3, color: GOLD, fontFamily: "Helvetica-Bold", marginBottom: 14 },
  title: { fontSize: 30, fontFamily: "Times-Bold", textAlign: "center", textTransform: "uppercase", letterSpacing: 1 },
  rule: { alignSelf: "center", marginTop: 10, marginBottom: 20 },
  body: { fontSize: 12.5, lineHeight: 1.7, textAlign: "center", color: "#2a3a4f", marginHorizontal: 60 },
  studentName: { fontFamily: "DancingScript", fontSize: 36, textAlign: "center", marginTop: 12, marginBottom: 10 },
  meta: { fontSize: 9.5, textAlign: "center", color: "#5f6e84", marginBottom: 18 },
  seal: { alignSelf: "center", marginBottom: 6 },
  signatureRow: { flexDirection: "row", justifyContent: "center", gap: 48, marginTop: "auto" },
  signatureCol: { alignItems: "center", width: 170 },
  signatureImage: { width: 110, height: 40, objectFit: "contain", marginBottom: 2 },
  signatureImagePlaceholder: { height: 42 },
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

function RibbonSeal({ accentColor }: { accentColor: string }) {
  return (
    <Svg width={70} height={88} style={styles.seal}>
      <Polygon points="25,52 35,52 35,86 30,76 25,86" fill={accentColor} />
      <Polygon points="35,52 45,52 45,86 40,76 35,86" fill={accentColor} />
      <Circle cx={35} cy={35} r={30} fill={GOLD} />
      <Circle cx={35} cy={35} r={24} fill={accentColor} />
      <Polygon points={STAR_POINTS} fill={GOLD} />
    </Svg>
  );
}

export function CertificatePdf({ certificate }: { certificate: CertificateData }) {
  return (
    <Document title={certificate.title}>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <BorderFrame accentColor={certificate.accentColor} />
        <Image src={ACADEMY_LOGO_URL} style={styles.logo} />
        <Text style={styles.eyebrow}>Festina Academy</Text>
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

        <RibbonSeal accentColor={certificate.accentColor} />

        <View style={styles.signatureRow}>
          {certificate.signers.map((signer) => (
            <View key={signer.role} style={styles.signatureCol}>
              {signer.signatureUrl ? (
                <Image src={signer.signatureUrl} style={styles.signatureImage} />
              ) : (
                <View style={styles.signatureImagePlaceholder} />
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
