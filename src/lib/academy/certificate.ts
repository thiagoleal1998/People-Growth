// Elegibilidade + montagem dos dados do certificado de conclusão — usado
// só por POST /api/academy/certificate. Sempre via createAdminClient():
// academy_enrollments não tem policy pública (125_*.sql) e
// academy_certificate_templates é admin-only (126_*.sql), então o bypass
// de RLS aqui é intencional, igual aos outros endpoints da Academy.
import { createAdminClient } from "@/lib/supabase/server";
import { shortColumnistRole } from "@/lib/columnist-role";
import { pickLocale } from "@/lib/locale-content";
import type { AcademyCertificateTemplate } from "@/types/database.types";
import type { CertificateSigner, CertificateResult } from "./certificate-types";

function interpolate(template: string, values: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => values[key] ?? "");
}

const ROLE_LABELS = {
  pt: { instructor: "Instrutor(a) do curso", student: "Aluno(a)" },
  en: { instructor: "Course instructor", student: "Student" },
} as const;

export async function getCertificateData(courseId: string, email: string, locale: "pt" | "en"): Promise<CertificateResult> {
  const instructorRoleLabel = ROLE_LABELS[locale].instructor;
  const studentRoleLabel = ROLE_LABELS[locale].student;
  const supabase = await createAdminClient();
  const client = supabase as any;

  const { data: course } = await client.from("academy_courses").select("*").eq("id", courseId).maybeSingle();
  if (!course) return { eligible: false, reason: "not_enrolled" };

  const { data: enrollment } = await client
    .from("academy_enrollments")
    .select("name, completed_lessons, quiz_scores, certificate_issued_at")
    .eq("email", email)
    .eq("course_id", courseId)
    .maybeSingle();
  if (!enrollment) return { eligible: false, reason: "not_enrolled" };

  const { data: modules } = await client.from("academy_modules").select("id").eq("course_id", courseId);
  const moduleIds = (modules ?? []).map((m: { id: string }) => m.id);
  const { data: lessons } = moduleIds.length
    ? await client.from("academy_lessons").select("id, slug").in("module_id", moduleIds).eq("status", "published")
    : { data: [] };
  const publishedLessons: { id: string; slug: string }[] = lessons ?? [];
  if (publishedLessons.length === 0) return { eligible: false, reason: "not_enrolled" };

  const completedLessons: string[] = enrollment.completed_lessons ?? [];
  const allLessonsDone = publishedLessons.every((l) => completedLessons.includes(l.slug));
  if (!allLessonsDone) return { eligible: false, reason: "lessons_incomplete" };

  const lessonIds = publishedLessons.map((l) => l.id);
  const { data: quizQuestions } = lessonIds.length ? await client.from("academy_quiz_questions").select("lesson_id").in("lesson_id", lessonIds) : { data: [] };
  const quizLessonIds = new Set((quizQuestions ?? []).map((q: { lesson_id: string | null }) => q.lesson_id).filter(Boolean));
  const quizScores: Record<string, number> = enrollment.quiz_scores ?? {};
  const minScore: number = course.certificate_min_quiz_score ?? 70;
  const quizLessonsOk = publishedLessons
    .filter((l) => quizLessonIds.has(l.id))
    .every((l) => (quizScores[l.slug] ?? 0) >= minScore);
  if (!quizLessonsOk) return { eligible: false, reason: "quiz_score_low" };

  let issuedAt: string = enrollment.certificate_issued_at;
  if (!issuedAt) {
    issuedAt = new Date().toISOString();
    await client.from("academy_enrollments").update({ certificate_issued_at: issuedAt }).eq("email", email).eq("course_id", courseId);
  }

  const { data: template } = await client.from("academy_certificate_templates").select("*").eq("kind", "free").maybeSingle();
  const tpl = template as AcademyCertificateTemplate | null;

  let instructor: { name: string; signature_url: string | null; role_pt: string | null; role_en: string | null; org_chart_role: string | null } | null = null;
  if (course.instructor_columnist_id) {
    const { data } = await client.from("columnists").select("name, signature_url, role_pt, role_en, org_chart_role").eq("id", course.instructor_columnist_id).maybeSingle();
    instructor = data ?? null;
  }
  const instructorIsCcao = instructor ? shortColumnistRole(instructor) === "CCAO" : false;

  const { data: activeColumnists } = await client.from("columnists").select("name, signature_url, role_pt, role_en, org_chart_role").eq("status", "active");
  const ccao = (activeColumnists ?? []).find((c: { role_pt: string | null; role_en: string | null; org_chart_role: string | null }) => shortColumnistRole(c) === "CCAO") ?? null;

  const signers: CertificateSigner[] = [];
  if (instructor && !instructorIsCcao) {
    signers.push({ role: "instructor", name: instructor.name, roleLabel: instructorRoleLabel, signatureUrl: instructor.signature_url });
  }
  if (ccao) {
    signers.push({ role: "ccao", name: ccao.name, roleLabel: pickLocale(locale, tpl?.ccao_label_pt ?? null, tpl?.ccao_label_en ?? null) ?? "CCAO, Festina Academy", signatureUrl: ccao.signature_url });
  }
  signers.push({ role: "student", name: enrollment.name, roleLabel: studentRoleLabel, signatureUrl: null });

  const hoursLabel = course.estimated_hours != null ? `${course.estimated_hours}h` : null;
  const dateLabel = new Date(issuedAt).toLocaleDateString(locale === "en" ? "en-US" : "pt-BR");
  const courseTitle = pickLocale(locale, course.title_pt, course.title_en) ?? course.title_pt;
  const values = { student_name: enrollment.name, course_title: courseTitle, hours: hoursLabel ?? "", date: dateLabel };

  const titleTpl = pickLocale(locale, tpl?.title_pt ?? null, tpl?.title_en ?? null) ?? "Certificado de Conclusão";
  const bodyTpl = pickLocale(locale, tpl?.body_pt ?? null, tpl?.body_en ?? null) ?? "Certificamos que {{student_name}} concluiu o curso \"{{course_title}}\".";

  return {
    eligible: true,
    certificate: {
      studentName: enrollment.name,
      courseTitle,
      hoursLabel,
      issuedAtLabel: dateLabel,
      title: interpolate(titleTpl, values),
      body: interpolate(bodyTpl, values),
      accentColor: tpl?.accent_color ?? "#315E9C",
      signers,
    },
  };
}
