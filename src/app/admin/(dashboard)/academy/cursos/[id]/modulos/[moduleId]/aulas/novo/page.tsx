import { LessonForm } from "../LessonForm";

export default async function NovaAcademyLessonPage({ params }: { params: Promise<{ id: string; moduleId: string }> }) {
  const { id, moduleId } = await params;
  return <LessonForm courseId={id} moduleId={moduleId} />;
}
