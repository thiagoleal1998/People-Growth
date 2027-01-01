"use client";

// Só aparece quando o progresso local já parece completo (heurística de
// UX — evita mostrar o botão pra quem mal começou); a elegibilidade de
// verdade é sempre recalculada no servidor a partir de academy_enrollments
// no clique (ver /api/academy/certificate), porque o progresso local
// (localStorage) pode ser forjado e não é a fonte da verdade.
import { useEffect, useState } from "react";
import { Award, Loader2 } from "lucide-react";
import { loadCourseProgress } from "@/lib/academy/progress";
import { loadIdentity } from "@/lib/academy/identity";
import { trackAcademyEvent } from "@/lib/academy/track";
import type { CertificateResult } from "@/lib/academy/certificate-types";

function slugifyFileName(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

type Labels = {
  downloadButton: string;
  generating: string;
  notEligibleTitle: string;
  reasonNotEnrolled: string;
  reasonLessonsIncomplete: string;
  reasonQuizScoreLow: string;
  errorGeneric: string;
};

export function CertificateDownloadButton({
  courseId,
  courseSlug,
  allLessonSlugs,
  locale,
  labels,
}: {
  courseId: string;
  courseSlug: string;
  allLessonSlugs: string[];
  locale: "pt" | "en";
  labels: Labels;
}) {
  const [eligible, setEligible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const progress = loadCourseProgress(courseSlug);
    const allDone = allLessonSlugs.length > 0 && allLessonSlugs.every((slug) => progress.completedLessons.includes(slug));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura de localStorage, só existe no cliente
    setEligible(allDone);
  }, [courseSlug, allLessonSlugs]);

  async function handleClick() {
    const identity = loadIdentity();
    if (!identity) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/academy/certificate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: identity.email, courseId, locale }),
      });
      const result = (await res.json()) as CertificateResult | { error: string };
      if ("error" in result) {
        setError(labels.errorGeneric);
        return;
      }
      if (!result.eligible) {
        const reasonLabel = result.reason === "lessons_incomplete" ? labels.reasonLessonsIncomplete : result.reason === "quiz_score_low" ? labels.reasonQuizScoreLow : labels.reasonNotEnrolled;
        setError(reasonLabel);
        return;
      }

      const { pdf } = await import("@react-pdf/renderer");
      const { CertificatePdf } = await import("./CertificatePdf");
      const blob = await pdf(<CertificatePdf certificate={result.certificate} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `certificado-${slugifyFileName(result.certificate.courseTitle)}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      trackAcademyEvent(courseSlug, "course_complete", locale);
    } catch {
      setError(labels.errorGeneric);
    } finally {
      setLoading(false);
    }
  }

  if (!eligible) return null;

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.5rem",
          width: "100%",
          backgroundColor: "#C89A4A",
          color: "#0d1b2a",
          padding: "0.875rem 1.5rem",
          borderRadius: "0.75rem",
          fontWeight: 700,
          border: "none",
          cursor: loading ? "default" : "pointer",
          opacity: loading ? 0.75 : 1,
          boxSizing: "border-box",
        }}
      >
        {loading ? <Loader2 size={18} style={{ animation: "certificate-spin 1s linear infinite" }} /> : <Award size={18} />}
        {loading ? labels.generating : labels.downloadButton}
      </button>
      {error && <p style={{ color: "#c0392b", fontSize: "0.8125rem", marginTop: "0.625rem" }}>{error}</p>}
      <style>{`@keyframes certificate-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
