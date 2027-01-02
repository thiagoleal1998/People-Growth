import type { Metadata } from "next";
import { SkipToContentLink } from "@/components/layout/SkipToContentLink";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { AcademyHeader } from "@/components/academy/AcademyHeader";
import { AcademyFooter } from "@/components/academy/AcademyFooter";
import { ACADEMY_LOGO_URL } from "@/lib/brand-logos";
import { ogImageUrl } from "@/lib/og-image";

// Nenhuma página da Academy define seu próprio `openGraph` (cada uma só
// define title/description/alternates), então todas herdam este default
// daqui — corrige o card de link preview (WhatsApp/Discord/etc) mostrando
// a logo do site inteiro em vez da logo da Academy. fit:"contain"+bg
// branco, mesmo tratamento do fallback de favicon/logo em
// [locale]/layout.tsx, já que a logo é um PNG com fundo transparente.
// `twitter`/`openGraph` de um layout/página filho SUBSTITUEM (não fazem
// merge com) o do pai — por isso repete "summary_large_image" aqui: sem
// isso, o card cai pro formato de thumbnail pequeno, que corta a logo
// (centraliza e recorta em quadrado uma imagem larga).
export async function generateMetadata(): Promise<Metadata> {
  const ogImage = ogImageUrl(ACADEMY_LOGO_URL, { fit: "contain", bg: "ffffff" });
  return {
    openGraph: { images: ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : undefined },
    twitter: { card: "summary_large_image", images: ogImage ? [ogImage] : undefined },
  };
}

// Ambiente dedicado da Festina Academy (estilo Udemy/Hotmart) — grupo de
// rotas irmão de (public), não filho: por isso não herda <Navbar>/<Footer>/
// <UtilityBar>/<SocialSidebar> do site institucional (mesmo padrão de
// isolamento de chrome já usado por [locale]/cartao/[slug], que também não
// tem layout.tsx intermediário nenhum). academy_enabled continua sendo
// checado por página (isAcademyEnabled()), não aqui.
export default function AcademyShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100dvh" }}>
      <SkipToContentLink />
      <AcademyHeader />
      {/* flex:1 empurra o rodapé pro fim do viewport em páginas com pouco
          conteúdo (ex: aula ainda "Carregando seu progresso...") — sem
          isso o rodapé aparecia logo abaixo do conteúdo curto, sobrando
          um vão em branco embaixo dele. */}
      <main id="main-content" style={{ flex: 1 }}>{children}</main>
      <AcademyFooter />
      <CookieBanner />
    </div>
  );
}
