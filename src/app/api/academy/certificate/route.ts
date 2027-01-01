import { NextRequest, NextResponse } from "next/server";
import { getClientIp, checkRateLimit } from "@/lib/rate-limit";
import { getCertificateData } from "@/lib/academy/certificate";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// A elegibilidade é sempre recalculada aqui a partir do academy_enrollments
// real (nunca confiando no progresso local do navegador, que dá pra
// forjar) — ver src/lib/academy/certificate.ts. Devolve os dados prontos
// pro PDF ser montado no cliente (CertificatePdf.tsx via @react-pdf/
// renderer, mesmo padrão do Festina Tools), não o PDF em si.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, courseId, locale } = body as { email?: unknown; courseId?: unknown; locale?: unknown };

    if (typeof email !== "string" || typeof courseId !== "string") {
      return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(normalizedEmail)) {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
    }
    const normalizedLocale = locale === "en" ? "en" : "pt";

    const ip = getClientIp(req);
    const { limited } = await checkRateLimit(ip, "academy-certificate", { maxAttempts: 60, windowMinutes: 60 });
    if (limited) {
      return NextResponse.json({ error: "Muitas tentativas. Tente novamente mais tarde." }, { status: 429 });
    }

    const result = await getCertificateData(courseId, normalizedEmail, normalizedLocale);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Academy certificate error:", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
