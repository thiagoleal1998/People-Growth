import { PageHeader } from "@/components/admin/ui";
import { MfaSettingsCard } from "@/components/admin/MfaSettingsCard";
import { ChangePasswordCard } from "@/app/colunista/(dashboard)/perfil/ChangePasswordCard";

export default function AdminPerfilPage() {
  return (
    <div>
      <PageHeader title="Meu perfil" />
      <ChangePasswordCard />
      <MfaSettingsCard />
    </div>
  );
}
