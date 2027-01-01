import { SkipToContentLink } from "@/components/layout/SkipToContentLink";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { AcademyHeader } from "@/components/academy/AcademyHeader";
import { AcademyFooter } from "@/components/academy/AcademyFooter";

// Ambiente dedicado da Festina Academy (estilo Udemy/Hotmart) — grupo de
// rotas irmão de (public), não filho: por isso não herda <Navbar>/<Footer>/
// <UtilityBar>/<SocialSidebar> do site institucional (mesmo padrão de
// isolamento de chrome já usado por [locale]/cartao/[slug], que também não
// tem layout.tsx intermediário nenhum). academy_enabled continua sendo
// checado por página (isAcademyEnabled()), não aqui.
export default function AcademyShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SkipToContentLink />
      <AcademyHeader />
      <main id="main-content">{children}</main>
      <AcademyFooter />
      <CookieBanner />
    </>
  );
}
