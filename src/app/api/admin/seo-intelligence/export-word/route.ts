import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { AlignmentType, BorderStyle, Document, Header, HeadingLevel, ImageRun, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from "docx";
import { getCurrentProfile } from "@/lib/auth/profile";
import { createClient } from "@/lib/supabase/server";
import { resolveReportAuthor } from "@/lib/relatorios/report-author";
import { fetchSeoIntelligenceReportData, SEO_ISSUE_TYPE_LABELS, SEO_SEVERITY_LABELS, severityCounts, type SeoReportIssue } from "@/lib/seo-intelligence-report";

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

function buildDocChildren(run: { startedAt: string; triggerType: "manual" | "scheduled"; pagesChecked: number; issuesFound: number }, issues: SeoReportIssue[]) {
  const counts = severityCounts(issues);
  const children: (Paragraph | Table)[] = [
    new Paragraph({ text: "Resumo da varredura", heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 120 } }),
    sectionTable(
      ["Métrica", "Valor"],
      [
        ["Data da varredura", new Date(run.startedAt).toLocaleString("pt-BR")],
        ["Gatilho", run.triggerType === "scheduled" ? "Agendada" : "Manual"],
        ["Páginas verificadas", run.pagesChecked],
        ["Problemas encontrados", run.issuesFound],
        ["Severidade alta", counts.high],
        ["Severidade média", counts.medium],
        ["Severidade baixa", counts.low],
      ]
    ),
  ];

  if (issues.length > 0) {
    children.push(
      new Paragraph({ text: "Problemas encontrados", heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 120 } }),
      sectionTable(
        ["Severidade", "Tipo", "Página", "Descrição"],
        issues.map((i) => [SEO_SEVERITY_LABELS[i.severity], SEO_ISSUE_TYPE_LABELS[i.issueType], i.pageUrl, i.description])
      )
    );
  }

  return children;
}

export async function GET(req: NextRequest) {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") {
    return NextResponse.json({ error: "Acesso restrito a administradores." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const runId = searchParams.get("runId");

  const report = await fetchSeoIntelligenceReportData(runId);
  if (!report) {
    return NextResponse.json({ error: "Execução não encontrada." }, { status: 404 });
  }

  const supabase = await createClient();
  const { data: configRows } = await supabase
    .from("site_config")
    .select("key,value")
    .in("key", ["logo_document_url", "report_decoration_url"]);
  const configMap = Object.fromEntries((configRows ?? []).map((r: { key: string; value: string }) => [r.key, r.value]));

  const [author, logo, decoration] = await Promise.all([
    resolveReportAuthor(profile),
    fetchImageSizedTo(configMap.logo_document_url ?? null, 140),
    fetchImageSizedTo(configMap.report_decoration_url ?? null, 55),
  ]);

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
    new Paragraph({ text: "Diagnóstico de SEO — Festina SEO Intelligence", heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, spacing: { before: 200, after: 280 } })
  );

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
        children: [...headerChildren, ...buildDocChildren(report.run, report.issues), ...signature],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": 'attachment; filename="diagnostico-seo.docx"',
    },
  });
}
