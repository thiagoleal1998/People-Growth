import { PageHeader } from "@/components/admin/ui";
import { MfaSettingsCard } from "@/components/admin/MfaSettingsCard";

export default function AdminPerfilPage() {
  return (
    <div>
      <PageHeader title="Meu perfil" />
      <MfaSettingsCard />
    </div>
  );
}
