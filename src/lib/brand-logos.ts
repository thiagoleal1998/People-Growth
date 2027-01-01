// Logos for the three brands inside the Grupo Festina umbrella — re-hosted on
// the project's own Storage bucket (site-assets) rather than referencing the
// original upload location, same pattern as NFL_LOGO_URL/NBA_LOGO_URL.
const BRAND_LOGO_BASE = "https://lqgkxpoyymokrratgabe.supabase.co/storage/v1/object/public/site-assets/brand-logos";

export const PEOPLE_GROWTH_LOGO_URL = `${BRAND_LOGO_BASE}/people-growth.png`;

// -v2 files: the Ponto de Réplica and Mea Sententia logos as originally
// supplied were flattened onto a solid black background (no alpha channel
// at all — confirmed via sharp's metadata, not just how they looked), unlike
// the People & Growth file, which was already a true transparent PNG. Re-cut
// with a screen-style alpha matte (alpha = max(r,g,b), since both are light
// metallic renders on pure black) rather than asking for a re-export.
export const PONTO_DE_REPLICA_LOGO_URL = `${BRAND_LOGO_BASE}/ponto-de-replica-v2.png`;

// -v3: replaces -v2, which misspelled "Sententia" as "Setentia" (missing an
// "n") right in the artwork — a genuine typo in the supplied file, not a
// transparency issue like the other two. Already a true transparent PNG,
// no alpha-matte recut needed this time.
export const MEA_SENTENTIA_LOGO_URL = `${BRAND_LOGO_BASE}/mea-sententia-v3.png`;

// Not one of the three editorial sub-brands above — Festina Tools is a
// separate product (see src/lib/festina-tools/) — but re-hosted the same
// way, in the same bucket, so it belongs alongside them.
// -v2: the file as originally uploaded was ~1MB (a detailed illustration
// at full resolution), which got embedded at that size into every single
// generated PDF just for a ~48x36pt header logo. Re-exported at 500px
// wide (39KB) — plenty for both the PDF header and the small hero chip.
// Kept at a new path rather than overwriting festina-tools.png because
// Supabase Storage's CDN had already cached the 1MB file at that exact
// URL (confirmed via `x-cache: HIT` serving stale bytes after upsert) —
// same reasoning as the other -v2/-v3 files above.
export const FESTINA_TOOLS_LOGO_URL = `${BRAND_LOGO_BASE}/festina-tools-v2.png`;

// Festina AI Lab — segundo produto digital gratuito do grupo (src/lib/ai-lab/),
// mesmo tratamento do Festina Tools: re-hospedado no bucket, não a logo original.
export const AI_LAB_LOGO_URL = `${BRAND_LOGO_BASE}/ai-lab.png`;

// Festina Academy — terceiro produto digital gratuito do grupo
// (src/lib/academy/), mesmo tratamento dos dois anteriores.
export const ACADEMY_LOGO_URL = `${BRAND_LOGO_BASE}/academy.png`;

// Mesma logo, com o texto "Festina"/"ACADEMY" recolorido para branco/azul
// claro — só para uso sobre o fundo azul-marinho escuro do AcademyHeader,
// onde as cores originais (navy/azul médio) ficam ilegíveis.
export const ACADEMY_LOGO_LIGHT_URL = `${BRAND_LOGO_BASE}/academy-light.png`;
