import { createClient, createAdminClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/profile";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { PushReminderBanner } from "@/components/PushReminderBanner";
import { ADMIN_MENU_DEFAULTS, applyMenuOverrides, type MenuOverride } from "@/lib/menu-registry";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  const [{ data: configData }, profile, { count: pendingComments }, { count: newLeads }, { count: newErrors }, { count: openTickets }, { count: pendingResets }, { data: menuOverridesData }] = await Promise.all([
    client.from("site_config").select("value").eq("key", "logo_url").single(),
    getCurrentProfile(),
    client.from("comments").select("id", { count: "exact", head: true }).eq("status", "pending"),
    client.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
    client.from("error_reports").select("id", { count: "exact", head: true }).eq("status", "new"),
    client.from("internal_tickets").select("id", { count: "exact", head: true }).neq("status", "resolved"),
    client.from("password_reset_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    client.from("menu_items").select("id,label,sort_order").eq("panel", "admin"),
  ]);

  let unreadMessages = 0;
  if (profile?.id) {
    const { count } = await client.from("messages").select("id", { count: "exact", head: true }).eq("recipient_id", profile.id).is("read_at", null);
    unreadMessages = count ?? 0;
  }
  const logoUrl = configData?.value as string | undefined;
  const menu = applyMenuOverrides(ADMIN_MENU_DEFAULTS, (menuOverridesData ?? []) as MenuOverride[]);

  if (profile?.id) {
    const admin = await createAdminClient();
    await (admin as any) // eslint-disable-line @typescript-eslint/no-explicit-any
      .from("user_profiles")
      .update({ last_seen_at: new Date().toISOString() })
      .eq("id", profile.id);
  }

  let userName: string | undefined;
  let userPhoto: string | undefined;
  let isFounder = false;
  if (profile?.columnist_id) {
    const { data: columnist } = await client.from("columnists").select("name,photo_url,is_founder").eq("id", profile.columnist_id).single();
    userName = columnist?.name;
    userPhoto = columnist?.photo_url ?? undefined;
    isFounder = Boolean(columnist?.is_founder);
  }
  // "Documentos" (which also holds Financeiro/Relatórios as sub-sections)
  // only ever reaches AdminSidebar for C-level — every page under it also
  // re-checks this server-side via requireFounder(), this is just so a
  // non-founder admin never even sees the link.
  const visibleMenu = isFounder ? menu : menu.filter((item) => item.id !== "documentos");

  return (
    <div className="admin-shell" style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <AdminSidebar
        menu={visibleMenu}
        logoUrl={logoUrl}
        userName={userName ?? profile?.email}
        userPhoto={userPhoto}
        counts={{ comentarios: pendingComments ?? 0, leads: newLeads ?? 0, chamados: (newErrors ?? 0) + (openTickets ?? 0), resetRequests: pendingResets ?? 0, mensagens: unreadMessages }}
      />
      <main className="admin-scroll admin-main" style={{ flex: 1, padding: "2rem", overflowY: "auto", height: "100%", minWidth: 0 }}>
        <PushReminderBanner />
        {children}
      </main>
      <style>{`
        @media (max-width: 900px) {
          .admin-shell { display: block !important; height: auto !important; overflow: visible !important; }
          .admin-main { height: auto !important; overflow: visible !important; padding: 4.5rem 1rem 2rem !important; }
          /* Wide tables scroll sideways inside themselves instead of being cut off. */
          .admin-main table { display: block; overflow-x: auto; max-width: 100%; }
        }
      `}</style>
    </div>
  );
}
