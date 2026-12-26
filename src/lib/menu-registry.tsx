import type { ReactNode } from "react";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Settings,
  Users,
  Mail,
  Monitor,
  MessageSquare,
  KeyRound,
  ScrollText,
  Megaphone,
  LifeBuoy,
  Tag,
  Calendar,
  Building2,
  Home,
  MessageCircle,
  ListChecks,
  UserCircle,
  Landmark,
  Wallet,
  Receipt,
  HandCoins,
  TrendingUp,
  SlidersHorizontal,
  Ticket,
  Kanban,
  FolderLock,
} from "lucide-react";

export type CountKey = "comentarios" | "leads" | "chamados" | "resetRequests" | "mensagens";
// icon is a pre-rendered element (<Home size={17} />), not a component
// reference — a component type isn't a plain serializable value, so it
// can't cross the server→client boundary into AdminSidebar/ColumnistSidebar
// (both "use client"), while an already-rendered element can.
export type MenuLink = { id: string; href: string; label: string; icon: ReactNode; countKey?: CountKey; activeMatch?: string[] };
export type MenuGroup = { id: string; label: string; icon: ReactNode; children: MenuLink[] };
export type MenuEntry = MenuLink | MenuGroup;

export function isMenuGroup(item: MenuEntry): item is MenuGroup {
  return "children" in item;
}

// The code-defined structure and order — hrefs, icons and badge wiring stay
// fixed here regardless of what gets customized; only label/position are
// ever overridden (see applyMenuOverrides below). A group's own children
// keep their built-in order and labels — only top-level entries (the group
// itself counts as one) are reorderable/renamable from the admin.
export const ADMIN_MENU_DEFAULTS: MenuEntry[] = [
  { id: "dashboard", href: "/admin", label: "Dashboard", icon: <LayoutDashboard size={17} /> },
  { id: "artigos", href: "/admin/artigos", label: "Artigos", icon: <FileText size={17} />, countKey: "comentarios", activeMatch: ["/admin/comentarios"] },
  { id: "calendario", href: "/admin/calendario", label: "Calendário de Divulgação", icon: <Calendar size={17} /> },
  {
    id: "consultoria",
    href: "/admin/consultoria",
    label: "Consultoria",
    icon: <Briefcase size={17} />,
    activeMatch: ["/admin/servicos", "/admin/portfolio", "/admin/cursos", "/admin/recursos", "/admin/diagnosticos"],
  },
  { id: "leads", href: "/admin/leads", label: "Leads / CRM", icon: <Users size={17} />, countKey: "leads" },
  { id: "chamados", href: "/admin/chamados", label: "Chamados", icon: <LifeBuoy size={17} />, countKey: "chamados" },
  { id: "comunicados", href: "/admin/comunicados", label: "Comunicados", icon: <Megaphone size={17} /> },
  { id: "instrucoes", href: "/admin/instrucoes", label: "Canal de Instruções", icon: <ListChecks size={17} /> },
  { id: "mensagens", href: "/admin/mensagens", label: "Mensagens", icon: <MessageSquare size={17} />, countKey: "mensagens" },
  { id: "tarefas", href: "/admin/tarefas", label: "Tarefas", icon: <Kanban size={17} /> },
  {
    id: "marketing",
    label: "Marketing",
    icon: <Megaphone size={17} />,
    children: [
      { id: "marketing-newsletter", href: "/admin/newsletter", label: "Newsletter", icon: <Mail size={17} /> },
      { id: "marketing-publicidade", href: "/admin/publicidade", label: "Publicidade", icon: <Megaphone size={17} /> },
      { id: "marketing-promocoes", href: "/admin/promocoes", label: "Promoções", icon: <Tag size={17} /> },
      { id: "marketing-depoimentos", href: "/admin/depoimentos", label: "Depoimentos", icon: <MessageSquare size={17} /> },
      { id: "marketing-midia", href: "/admin/midia", label: "Na Mídia", icon: <Monitor size={17} /> },
    ],
  },
  // Only ever shown to C-level (see isCurrentUserFounder/requireFounder) —
  // filtered out of the menu passed to AdminSidebar for anyone else, in
  // admin/(dashboard)/layout.tsx, before this list ever reaches the client.
  {
    id: "financeiro",
    label: "Financeiro",
    icon: <Wallet size={17} />,
    children: [
      { id: "financeiro-dashboard", href: "/admin/financeiro", label: "Visão geral", icon: <Wallet size={17} /> },
      { id: "financeiro-lancamentos", href: "/admin/financeiro/lancamentos", label: "Lançamentos", icon: <Receipt size={17} /> },
      { id: "financeiro-clientes", href: "/admin/financeiro/clientes", label: "Clientes", icon: <HandCoins size={17} /> },
      { id: "financeiro-projecao", href: "/admin/financeiro/projecao", label: "Projeção", icon: <TrendingUp size={17} /> },
      { id: "financeiro-parametros", href: "/admin/financeiro/parametros", label: "Parâmetros", icon: <SlidersHorizontal size={17} /> },
    ],
  },
  // Only ever shown to C-level (see isCurrentUserFounder/requireFounder) —
  // filtered out of the menu passed to AdminSidebar for anyone else, in
  // admin/(dashboard)/layout.tsx, before this list ever reaches the client.
  // One link, not a sidebar group — "Atas"/"Estratégia" are an in-page tab
  // switcher inside this single page (same pattern as Configurações), and
  // "Relatórios" (moved here from its own former top-level menu entry,
  // restricting it to C-level same as everything else under Documentos) is
  // a third pill that links to its own sub-route, /admin/documentos/relatorios
  // — not separate sidebar entries/routes either way.
  { id: "documentos", href: "/admin/documentos", label: "Documentos", icon: <FolderLock size={17} /> },
  { id: "usuarios", href: "/admin/usuarios", label: "Usuários", icon: <KeyRound size={17} />, countKey: "resetRequests", activeMatch: ["/admin/colunistas"] },
  { id: "empresa", href: "/admin/empresa", label: "A empresa", icon: <Building2 size={17} /> },
  { id: "eventos", href: "/admin/eventos", label: "Feiras e Eventos", icon: <Ticket size={17} /> },
  { id: "institucional", href: "/admin/institucional", label: "Institucional", icon: <Landmark size={17} /> },
  { id: "paginas", href: "/admin/paginas", label: "Páginas Legais", icon: <ScrollText size={17} /> },
  { id: "configuracoes", href: "/admin/configuracoes", label: "Configurações", icon: <Settings size={17} />, activeMatch: ["/admin/seo"] },
  { id: "perfil", href: "/admin/perfil", label: "Meu perfil", icon: <UserCircle size={17} /> },
];

export const COLUMNIST_MENU_DEFAULTS: MenuLink[] = [
  { id: "inicio", href: "/colunista", label: "Início", icon: <Home size={17} /> },
  { id: "artigos", href: "/colunista/artigos", label: "Meus artigos", icon: <FileText size={17} /> },
  { id: "comentarios", href: "/colunista/comentarios", label: "Comentários", icon: <MessageCircle size={17} /> },
  { id: "comunicados", href: "/colunista/comunicados", label: "Comunicados", icon: <Megaphone size={17} /> },
  { id: "instrucoes", href: "/colunista/instrucoes", label: "Canal de Instruções", icon: <ListChecks size={17} /> },
  { id: "mensagens", href: "/colunista/mensagens", label: "Mensagens", icon: <MessageSquare size={17} /> },
  { id: "chamados", href: "/colunista/chamados", label: "Chamados", icon: <LifeBuoy size={17} /> },
  { id: "empresa", href: "/colunista/empresa", label: "A empresa", icon: <Building2 size={17} /> },
  { id: "perfil", href: "/colunista/perfil", label: "Meu perfil", icon: <UserCircle size={17} /> },
];

// Everything the colunista panel has, plus the two cargo/career-plan pages
// that only make sense for someone with a formal role_profiles entry.
export const EQUIPE_MENU_DEFAULTS: MenuLink[] = [
  { id: "inicio", href: "/equipe", label: "Início", icon: <Home size={17} /> },
  { id: "artigos", href: "/equipe/artigos", label: "Meus artigos", icon: <FileText size={17} /> },
  { id: "calendario", href: "/equipe/calendario", label: "Calendário de Divulgação", icon: <Calendar size={17} /> },
  { id: "comentarios", href: "/equipe/comentarios", label: "Comentários", icon: <MessageCircle size={17} /> },
  { id: "comunicados", href: "/equipe/comunicados", label: "Comunicados", icon: <Megaphone size={17} /> },
  { id: "instrucoes", href: "/equipe/instrucoes", label: "Canal de Instruções", icon: <ListChecks size={17} /> },
  { id: "mensagens", href: "/equipe/mensagens", label: "Mensagens", icon: <MessageSquare size={17} /> },
  { id: "chamados", href: "/equipe/chamados", label: "Chamados", icon: <LifeBuoy size={17} /> },
  { id: "tarefas", href: "/equipe/tarefas", label: "Tarefas", icon: <Kanban size={17} /> },
  { id: "empresa", href: "/equipe/empresa", label: "A empresa", icon: <Building2 size={17} /> },
  { id: "cargo", href: "/equipe/cargo", label: "Meu cargo", icon: <Briefcase size={17} /> },
  { id: "plano-carreira", href: "/equipe/plano-de-carreira", label: "Meu plano de carreira", icon: <TrendingUp size={17} /> },
  { id: "perfil", href: "/equipe/perfil", label: "Meu perfil", icon: <UserCircle size={17} /> },
];

export type MenuOverride = { id: string; label: string; sort_order: number };

// No saved rows for a panel = untouched, so the defaults' own order stands.
// Once customized, every top-level item got a row the last time it was
// saved (see the "Menus" tab's save action, which always writes the full
// current list) — so if an override is missing for some id here, that's a
// newly added default item since the last save, placed at its normal
// position among the customized ones rather than dropped.
export function applyMenuOverrides<T extends MenuEntry>(defaults: T[], overrides: MenuOverride[]): T[] {
  if (overrides.length === 0) return defaults;
  const overrideById = new Map(overrides.map((o) => [o.id, o]));
  return [...defaults].sort((a, b) => {
    const orderA = overrideById.get(a.id)?.sort_order ?? defaults.indexOf(a);
    const orderB = overrideById.get(b.id)?.sort_order ?? defaults.indexOf(b);
    return orderA - orderB;
  }).map((item) => {
    const override = overrideById.get(item.id);
    return override ? { ...item, label: override.label } : item;
  });
}
