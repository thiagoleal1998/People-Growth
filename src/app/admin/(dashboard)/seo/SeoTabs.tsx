"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Field, Input, Textarea, SubmitButton, FieldGrid } from "@/components/admin/ui";
import { SeoIntelligencePanel, type SeoIntelligenceRun, type SeoIntelligenceIssue } from "./SeoIntelligencePanel";

const seoFields: { key: string; label: string; placeholder?: string; hint?: string }[] = [
  { key: "seo_meta_title_pt", label: "Título SEO (PT)", placeholder: "Festina", hint: "Substitui o título padrão nas buscas. Ideal até 60 caracteres." },
  { key: "seo_meta_title_en", label: "Título SEO (EN)", placeholder: "Festina" },
  { key: "seo_meta_description_pt", label: "Descrição SEO (PT)", hint: "Aparece nos resultados de busca. Ideal até 155 caracteres." },
  { key: "seo_meta_description_en", label: "Descrição SEO (EN)" },
  { key: "seo_og_image", label: "Imagem de compartilhamento (Open Graph)", placeholder: "https://...", hint: "Imagem exibida ao compartilhar o site no WhatsApp, LinkedIn, etc. Ideal 1200x630px." },
  { key: "seo_google_verification", label: "Código de verificação do Google Search Console", hint: "Cole apenas o valor do content da meta tag google-site-verification." },
  { key: "seo_twitter_handle", label: "Usuário no X/Twitter", placeholder: "@peoplegrowth" },
];

const geoFields: { key: string; label: string; placeholder?: string; hint?: string }[] = [
  {
    key: "geo_ai_summary_pt",
    label: "Resumo institucional para IA (PT)",
    hint: "Frase objetiva sobre quem é o Grupo Festina, usada como base para respostas de ferramentas como ChatGPT, Perplexity e Gemini.",
  },
  { key: "geo_ai_summary_en", label: "Resumo institucional para IA (EN)" },
];

const tabs = [
  { id: "seo", label: "SEO" },
  { id: "geo", label: "GEO" },
  { id: "aeo", label: "AEO" },
  { id: "analytics", label: "Analytics" },
  { id: "diagnostico", label: "Diagnóstico" },
] as const;

type TabId = (typeof tabs)[number]["id"];

function SitemapField({ siteUrl }: { siteUrl: string }) {
  const [copied, setCopied] = useState(false);
  const sitemapUrl = `${siteUrl}/sitemap.xml`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(sitemapUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard API unavailable — user can still select the text manually
    }
  }

  return (
    <Field
      label="Sitemap"
      hint="Cole essa URL no Google Search Console em Sitemaps (e no Bing Webmaster Tools, se usar). Ele é gerado automaticamente e já inclui todas as matérias publicadas."
    >
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <input
          readOnly
          value={sitemapUrl}
          onFocus={(e) => e.target.select()}
          style={{ flex: 1, padding: "0.625rem 0.75rem", borderRadius: "0.5rem", border: "1px solid var(--admin-border-strong)", fontSize: "0.85rem", backgroundColor: "var(--admin-surface-alt)", color: "var(--admin-text)", fontFamily: "inherit" }}
        />
        <button
          type="button"
          onClick={copy}
          style={{ display: "flex", alignItems: "center", gap: "0.375rem", padding: "0.625rem 0.875rem", borderRadius: "0.5rem", border: "1px solid var(--admin-border-strong)", backgroundColor: "var(--admin-surface)", color: copied ? "#A07B3B" : "var(--admin-text-secondary)", fontSize: "0.8125rem", fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>
    </Field>
  );
}

export function SeoTabs({
  values,
  action,
  siteUrl,
  recentSeoIntelligenceRuns,
  seoIntelligenceIssuesByRun,
}: {
  values: Record<string, string>;
  action: (formData: FormData) => void;
  siteUrl: string;
  recentSeoIntelligenceRuns: SeoIntelligenceRun[];
  seoIntelligenceIssuesByRun: Record<string, SeoIntelligenceIssue[]>;
}) {
  const [active, setActive] = useState<TabId>("seo");

  const tabBar = (
    <div style={{ display: "flex", gap: "0.25rem", borderBottom: "1px solid var(--admin-border)", marginBottom: "1.75rem" }}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => setActive(tab.id)}
          style={{
            padding: "0.75rem 1.25rem",
            fontSize: "0.875rem",
            fontWeight: 700,
            color: active === tab.id ? "#315E9C" : "var(--admin-muted)",
            background: "none",
            border: "none",
            borderBottom: active === tab.id ? "2px solid #315E9C" : "2px solid transparent",
            cursor: "pointer",
            marginBottom: "-1px",
          }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );

  // "Diagnóstico" isn't a settings form (it triggers a crawl + shows a
  // report, not fields to save) — kept as a sibling to the <form> below
  // instead of a tab panel inside it, so its own button isn't a nested
  // <form>/accidental extra submit for "Salvar alterações".
  if (active === "diagnostico") {
    return (
      <div style={{ maxWidth: "900px" }}>
        {tabBar}
        <div style={{ backgroundColor: "var(--admin-surface)", borderRadius: "1rem", border: "1px solid var(--admin-border)", padding: "1.75rem" }}>
          <SeoIntelligencePanel recentRuns={recentSeoIntelligenceRuns} issuesByRun={seoIntelligenceIssuesByRun} />
        </div>
      </div>
    );
  }

  return (
    <form action={action} style={{ maxWidth: "900px" }}>
      {tabBar}

      <div
        style={{ backgroundColor: "var(--admin-surface)", borderRadius: "1rem", border: "1px solid var(--admin-border)", padding: "1.75rem" }}
      >
        <div style={{ display: active === "seo" ? "block" : "none" }}>
          <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginBottom: "1.375rem" }}>
            Otimização para buscadores tradicionais (Google, Bing).
          </p>
          <SitemapField siteUrl={siteUrl} />
          <FieldGrid>
            {seoFields.map(({ key, label, placeholder, hint }) => (
              <Field key={key} label={label} hint={hint}>
                {key.includes("description") ? (
                  <Textarea name={key} rows={2} defaultValue={values[key] ?? ""} placeholder={placeholder} />
                ) : (
                  <Input name={key} defaultValue={values[key] ?? ""} placeholder={placeholder} />
                )}
              </Field>
            ))}
          </FieldGrid>
        </div>

        <div style={{ display: active === "geo" ? "block" : "none" }}>
          <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginBottom: "1.375rem" }}>
            Generative Engine Optimization — como assistentes de IA descrevem a marca. O robots.txt do site já permite o acesso de crawlers de IA (GPTBot, ClaudeBot, PerplexityBot, etc).
          </p>
          <FieldGrid>
            {geoFields.map(({ key, label, hint }) => (
              <Field key={key} label={label} hint={hint}>
                <Textarea name={key} rows={3} defaultValue={values[key] ?? ""} />
              </Field>
            ))}
          </FieldGrid>
        </div>

        <div style={{ display: active === "aeo" ? "block" : "none" }}>
          <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginBottom: "1.375rem" }}>
            Answer Engine Optimization — perguntas e respostas usadas para gerar dados estruturados (FAQ) que aparecem em respostas diretas de busca e assistentes de voz.
          </p>
          <FieldGrid>
            <Field
              label="Perguntas frequentes (PT)"
              hint='Uma pergunta e resposta por linha, separadas por " | ". Ex: O que é o Grupo Festina? | Uma consultoria e um espaço de conteúdo sobre negócios, pessoas e os temas que os impactam.'
            >
              <Textarea name="aeo_faq_pt" rows={8} defaultValue={values.aeo_faq_pt ?? ""} />
            </Field>
            <Field
              label="Perguntas frequentes (EN)"
              hint="Deixe em branco para usar as mesmas perguntas em português também na versão em inglês do site."
            >
              <Textarea name="aeo_faq_en" rows={8} defaultValue={values.aeo_faq_en ?? ""} />
            </Field>
          </FieldGrid>
        </div>

        <div style={{ display: active === "analytics" ? "block" : "none" }}>
          <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginBottom: "1.375rem" }}>
            Métricas de audiência do site.
          </p>
          <Field
            label="ID de métricas do Google Analytics (GA4)"
            hint="Encontrado em Admin > Fluxos de dados no Google Analytics. Deixe em branco para não carregar o Analytics no site."
          >
            <Input name="ga4_measurement_id" defaultValue={values.ga4_measurement_id ?? ""} placeholder="G-XXXXXXXXXX" />
          </Field>
          <Field
            label="Meta Pixel ID (Facebook/Instagram Ads)"
            hint="Encontrado no Gerenciador de Eventos do Meta Business. Necessário para remarketing em anúncios de Facebook/Instagram."
          >
            <Input name="meta_pixel_id" defaultValue={values.meta_pixel_id ?? ""} placeholder="123456789012345" />
          </Field>
          <Field
            label="LinkedIn Insight Tag — Partner ID"
            hint="Encontrado no LinkedIn Campaign Manager, em Ferramentas de Conta > Insight Tag. Necessário para remarketing em anúncios de LinkedIn."
          >
            <Input name="linkedin_partner_id" defaultValue={values.linkedin_partner_id ?? ""} placeholder="1234567" />
          </Field>
        </div>
      </div>

      <div style={{ marginTop: "1.5rem" }}>
        <SubmitButton>Salvar alterações</SubmitButton>
      </div>
    </form>
  );
}
