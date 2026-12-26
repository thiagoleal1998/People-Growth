import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { AlignmentType, BorderStyle, Document, Header, HeadingLevel, ImageRun, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from "docx";
import { getCurrentProfile, isCurrentUserFounder } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";
import { resolveReportAuthor } from "@/lib/relatorios/report-author";
import { buildGeneralReportData, type GeneralReportData } from "@/lib/relatorios/build-general-report";
import { parseReportDateRange } from "@/lib/relatorios/date-range";
import { buildDailyViewsChartPng } from "@/lib/relatorios/chart-image";

async function fetchImageSizedTo(url: string | null, targetWidth: number): Promise<{ data: Buffer; width: number; height: number } | null> {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const raw = Buffer.from(await res.arrayBuffer());
    const png = await sharp(raw).png().toBuffer();
    const metadata = await sharp(png).metadata();
    const width = metadata.width ?? targetWidth;
    const height = metadata.height ?? targetWidth;
    const targetHeight = Math.round((height / width) * targetWidth);
    return { data: png, width: targetWidth, height: targetHeight };
  } catch {
    return null;
  }
}

function sectionTable(headers: string[], rows: (string | number)[][]): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: headers.map(
          (h) =>
            new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: h, bold: true })] })],
              shading: { fill: "E8EEF6" },
            })
        ),
      }),
      ...rows.map(
        (row) =>
          new TableRow({
            children: row.map((cell) => new TableCell({ children: [new Paragraph(String(cell))] })),
          })
      ),
    ],
  });
}

function buildDocChildren(data: GeneralReportData, chartPng: Buffer | null) {
  const children: (Paragraph | Table)[] = [
    new Paragraph({ text: "Resumo geral", heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 120 } }),
    sectionTable(
      ["Métrica", "Valor"],
      [
        ["Visualizações de página", data.totalViews],
        ["Visitantes únicos", data.uniqueVisitors],
        ["Cliques em anúncios", data.totalClicks],
        ["CTR de anúncios (%)", data.ctr],
        ["Leitura média da página (%)", data.avgScrollDepth ?? "—"],
      ]
    ),
  ];

  if (chartPng) {
    children.push(
      new Paragraph({ text: "Visualizações ao longo do tempo", heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 120 } }),
      new Paragraph({
        children: [new ImageRun({ type: "png", data: chartPng, transformation: { width: 500, height: Math.round((220 / 640) * 500) } })],
      })
    );
  }

  if (data.topPages.length > 0) {
    children.push(
      new Paragraph({ text: "Páginas mais acessadas", heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 120 } }),
      sectionTable(
        ["Página", "Visualizações", "Visitantes únicos"],
        data.topPages.map((p) => [p.label, p.views, p.uniques])
      )
    );
  }

  if (data.topSources.length > 0) {
    children.push(
      new Paragraph({ text: "Origem do tráfego", heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 120 } }),
      sectionTable(
        ["Origem", "Visualizações", "Visitantes únicos"],
        data.topSources.map((s) => [s.label, s.views, s.uniques])
      )
    );
  }

  if (data.topLocations.length > 0) {
    children.push(
      new Paragraph({ text: "Localização dos visitantes", heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 120 } }),
      sectionTable(
        ["Local", "Visualizações", "Visitantes únicos"],
        data.topLocations.map((l) => [l.label, l.views, l.uniques])
      )
    );
  }

  if (data.topAds.length > 0) {
    children.push(
      new Paragraph({ text: "Desempenho dos anúncios", heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 120 } }),
      sectionTable(
        ["Anúncio", "Impressões", "Cliques", "CTR (%)"],
        data.topAds.map((a) => [a.title, a.impressions, a.clicks, a.ctr])
      )
    );
  }

  return children;
}

export async function GET(req: NextRequest) {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin" || !(await isCurrentUserFounder(profile))) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const { since, until } = parseReportDateRange(searchParams);

  const supabase = await createClient();
  // logo_url is a white wordmark made only for dark backgrounds (the login
  // panel, sidebars) — invisible on this document's white page, hence the
  // separate logo_document_url variant for light backgrounds.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: configRows } = await (supabase as any)
    .from("site_config")
    .select("key,value")
    .in("key", ["logo_document_url", "report_decoration_url"]);
  const configMap = Object.fromEntries((configRows ?? []).map((r: { key: string; value: string }) => [r.key, r.value]));

  const [author, data, logo, decoration] = await Promise.all([
    resolveReportAuthor(profile),
    buildGeneralReportData(since, until),
    fetchImageSizedTo(configMap.logo_document_url ?? null, 140),
    // Small, like a page number — sits in the header's top corner on every
    // page, not as a big graphic in the body.
    fetchImageSizedTo(configMap.report_decoration_url ?? null, 55),
  ]);
  const chartPng = await buildDailyViewsChartPng(data.dailyViews);

  const generatedAt = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });

  const headerChildren: Paragraph[] = [];
  if (logo) {
    headerChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new ImageRun({ type: "png", data: logo.data, transformation: { width: logo.width, height: logo.height } })],
      })
    );
  }
  headerChildren.push(
    new Paragraph({ text: "Relatório Grupo Festina", heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, spacing: { before: 200, after: 280 } })
  );

  // Signature block — who generated the document — sits at the very end,
  // like a real signature: name, then role, each its own line.
  const signature = [
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 480 },
      border: { top: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1" } },
      children: [new TextRun({ text: author.name, bold: true, color: "0F172A" })],
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [new TextRun({ text: author.role, color: "64748B" })],
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [new TextRun({ text: generatedAt, italics: true, color: "94A3B8", size: 18 })],
    }),
  ];

  const doc = new Document({
    sections: [
      {
        headers: decoration
          ? {
              default: new Header({
                children: [
                  new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    children: [new ImageRun({ type: "png", data: decoration.data, transformation: { width: decoration.width, height: decoration.height } })],
                  }),
                ],
              }),
            }
          : undefined,
        children: [...headerChildren, ...buildDocChildren(data, chartPng), ...signature],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": 'attachment; filename="relatorio.docx"',
    },
  });
}
