import { ModuleForm } from "../ModuleForm";

export default async function NovoAcademyModulePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ModuleForm courseId={id} />;
}
