"use client";

import { useState } from "react";
import { Field, Input, Select, SubmitButton, FieldGrid } from "@/components/admin/ui";
import { ErrorBanner } from "@/components/admin/ErrorBanner";
import { CategoriesManager } from "./CategoriesManager";
import { SeoTabs } from "../seo/SeoTabs";
import type { SeoIntelligenceRun, SeoIntelligenceIssue } from "../seo/SeoIntelligencePanel";
import { MenuEditor, type MenuEditorItem } from "./MenuEditor";
import { NotificationTemplatesManager } from "./NotificationTemplatesManager";
import { updateSiteConfig } from "./actions";
import type { Category, NotificationTemplate } from "@/types/database.types";

// Read-only — round detection is automatic (lib/tse.ts tries the 2nd-round
// TSE file first and falls back to the 1st round on its own), there's
// nothing to toggle here, just a way to see the current state at a glance.
export type ElectionStatusRow = { label: string; round: 1 | 2; statusText: string; sectionsPct: string };

const contactFields: { key: string; label: string; placeholder?: string }[] = [
  { key: "contact_email", label: "E-mail de contato" },
  { key: "whatsapp", label: "WhatsApp", placeholder: "+55 11 99999-9999" },
  { key: "linkedin", label: "LinkedIn (URL)" },
  { key: "instagram", label: "Instagram (URL)" },
  { key: "youtube", label: "YouTube (URL do canal)" },
  { key: "tiktok", label: "TikTok (URL)" },
  { key: "x", label: "X / Twitter (URL)" },
  { key: "calendly_url", label: "Link de agendamento (Calendly)" },
];

const homeContentFields: { key: string; label: string; placeholder?: string }[] = [
  { key: "hero_photo", label: "Foto de destaque (URL da imagem)" },
  { key: "hero_video_url", label: "Vídeo institucional (topo da home, ao lado do título — URL do YouTube)", placeholder: "https://www.youtube.com/watch?v=..." },
  { key: "featured_video_url", label: "Vídeo em destaque (URL de embed do YouTube)", placeholder: "https://www.youtube.com/embed/..." },
  { key: "shorts_video_url", label: "Vídeo vertical (Shorts, URL de embed do YouTube)", placeholder: "https://www.youtube.com/shorts/..." },
];

const weatherFields: { key: string; label: string; placeholder?: string }[] = [
  { key: "weather_city_name", label: "Cidade exibida", placeholder: "São Paulo" },
  { key: "weather_lat", label: "Latitude", placeholder: "-23.5505" },
  { key: "weather_lon", label: "Longitude", placeholder: "-46.6333" },
];

const liveFields: { key: string; label: string; placeholder?: string }[] = [
  { key: "live_stream_url", label: "Live (URL de embed do YouTube)", placeholder: "https://www.youtube.com/embed/live_stream?channel=..." },
  { key: "live_caption_pt", label: "Legenda da live", placeholder: "Ex: Thiago Leal comenta os principais temas da semana" },
  { key: "live_replay_url", label: "Replay (URL do YouTube) — aparece na mesma caixa quando não estiver ao vivo", placeholder: "https://www.youtube.com/watch?v=..." },
];

const tabs = [
  { id: "identidade", label: "Identidade visual" },
  { id: "tecnico", label: "Dados técnicos" },
  { id: "contato", label: "Contato" },
  { id: "home", label: "Conteúdo da home" },
  { id: "topo", label: "Barra de topo" },
  { id: "live", label: "Transmissão ao vivo" },
  { id: "eleicoes", label: "Eleições 2026" },
  { id: "esportes", label: "Esportes" },
  { id: "categorias", label: "Categorias" },
  { id: "notificacoes", label: "Modelos de notificação" },
  { id: "secoes", label: "Seções do site" },
  { id: "seo", label: "SEO, GEO & AEO" },
  { id: "menus", label: "Menus" },
] as const;

type TabId = (typeof tabs)[number]["id"];

const panelStyle = { backgroundColor: "var(--admin-surface)", borderRadius: "1rem", border: "1px solid var(--admin-border)", padding: "1.75rem" } as const;

export function ConfiguracoesTabs({
  values,
  categories,
  articleCounts,
  notificationTemplates,
  logoError,
  faviconError,
  logoDocumentError,
  initialTab,
  updateSeoConfigAction,
  siteUrl,
  adminMenuItems,
  columnistMenuItems,
  electionsStatus,
  recentSeoIntelligenceRuns,
  seoIntelligenceIssuesByRun,
}: {
  values: Record<string, string>;
  categories: Category[];
  articleCounts: Record<string, number>;
  notificationTemplates: NotificationTemplate[];
  logoError?: string;
  faviconError?: string;
  logoDocumentError?: string;
  initialTab?: string;
  updateSeoConfigAction: (formData: FormData) => void;
  siteUrl: string;
  adminMenuItems: MenuEditorItem[];
  columnistMenuItems: MenuEditorItem[];
  electionsStatus: ElectionStatusRow[];
  recentSeoIntelligenceRuns: SeoIntelligenceRun[];
  seoIntelligenceIssuesByRun: Record<string, SeoIntelligenceIssue[]>;
}) {
  const [active, setActive] = useState<TabId>(tabs.some((t) => t.id === initialTab) ? (initialTab as TabId) : "identidade");

  return (
    <div>
      {/* Categories live outside the site_config form (their own table, saved
          immediately per row), and SEO/GEO/AEO is its own form entirely (its
          own Server Action) — the tab nav sits above all three so switching
          tabs never touches any of them. SEO renders outside the
          site_config <form> below rather than as another tab inside it,
          since a <form> nested in another <form> is invalid HTML. */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.25rem", borderBottom: "1px solid var(--admin-border)", paddingBottom: "1rem" }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "0.5rem",
              border: `1px solid ${active === tab.id ? "#315E9C" : "var(--admin-border-strong)"}`,
              backgroundColor: active === tab.id ? "rgba(49, 94, 156,0.1)" : "var(--admin-surface)",
              color: active === tab.id ? "#315E9C" : "var(--admin-text-secondary)",
              fontWeight: 700,
              fontSize: "0.8125rem",
              cursor: "pointer",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {active === "seo" ? (
        <SeoTabs
          values={values}
          action={updateSeoConfigAction}
          siteUrl={siteUrl}
          recentSeoIntelligenceRuns={recentSeoIntelligenceRuns}
          seoIntelligenceIssuesByRun={seoIntelligenceIssuesByRun}
        />
      ) : active === "menus" ? (
        <div style={panelStyle}>
          <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginBottom: "1.5rem" }}>
            Ordem e nomes dos links nas sidebars do admin e do colunista. Os caminhos (URLs) ficam fixos — só o texto exibido e a posição mudam.
          </p>
          <MenuEditor panel="admin" title="Menu do admin" items={adminMenuItems} />
          <MenuEditor panel="colunista" title="Menu do colunista" items={columnistMenuItems} />
        </div>
      ) : (
      <form action={updateSiteConfig} style={{ maxWidth: "1400px" }}>
        <div style={{ display: active === "identidade" ? "block" : "none" }}>
          <div style={panelStyle}>
            <FieldGrid>
              <Field label="Logo do cabeçalho" hint="Aparece ao lado do nome Festina no topo do site. PNG, JPG, WEBP, SVG ou GIF, até 5MB.">
                {values.logo_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={values.logo_url} alt="Logo atual" style={{ height: "2.5rem", display: "block", marginBottom: "0.625rem", borderRadius: "0.25rem" }} />
                )}
                <input className="admin-file-input" type="file" name="logo_file" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif" />
                <ErrorBanner message={logoError} />
              </Field>

              <Field label="Favicon" hint="Ícone que aparece na aba do navegador. Ideal: PNG ou SVG quadrado, fundo transparente.">
                {values.favicon_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={values.favicon_url} alt="Favicon atual" style={{ height: "2rem", width: "2rem", display: "block", marginBottom: "0.625rem", borderRadius: "0.25rem" }} />
                )}
                <input className="admin-file-input" type="file" name="favicon_file" accept="image/png,image/x-icon,image/svg+xml" />
                <ErrorBanner message={faviconError} />
              </Field>

              <Field label="Logo para documentos (fundo claro)" hint="Versão colorida/escura da logo, para usar em documentos de fundo branco (ex: relatório em Word) — a logo do cabeçalho acima é branca, feita só para fundos escuros.">
                {values.logo_document_url && (
                  <div style={{ backgroundColor: "#f1f5f9", padding: "0.75rem", borderRadius: "0.5rem", marginBottom: "0.625rem", display: "inline-block" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={values.logo_document_url} alt="Logo para documentos atual" style={{ height: "2.5rem", display: "block" }} />
                  </div>
                )}
                <input className="admin-file-input" type="file" name="logo_document_file" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif" />
                <ErrorBanner message={logoDocumentError} />
              </Field>
            </FieldGrid>
          </div>
        </div>

        <div style={{ display: active === "tecnico" ? "block" : "none" }}>
          <div style={panelStyle}>
            <Field label="URL do site" hint="Ex: https://grupofestina.com.br — sem barra no final.">
              <Input name="site_url" defaultValue={values.site_url ?? ""} />
            </Field>
          </div>
        </div>

        <div style={{ display: active === "contato" ? "block" : "none" }}>
          <div style={panelStyle}>
            <FieldGrid>
              {contactFields.map(({ key, label, placeholder }) => (
                <Field key={key} label={label}>
                  <Input name={key} defaultValue={values[key] ?? ""} placeholder={placeholder} />
                </Field>
              ))}
            </FieldGrid>
          </div>
        </div>

        <div style={{ display: active === "home" ? "block" : "none" }}>
          <div style={panelStyle}>
            <FieldGrid>
              {homeContentFields.map(({ key, label, placeholder }) => (
                <Field key={key} label={label}>
                  <Input name={key} defaultValue={values[key] ?? ""} placeholder={placeholder} />
                </Field>
              ))}
            </FieldGrid>
          </div>
        </div>

        <div style={{ display: active === "topo" ? "block" : "none" }}>
          <div style={panelStyle}>
            <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginBottom: "1.125rem" }}>
              Cotação de dólar/euro, previsão do tempo e busca, exibidas acima do menu em todo o site. Encontre a latitude/longitude da cidade em latlong.net.
            </p>
            <FieldGrid>
              {weatherFields.map(({ key, label, placeholder }) => (
                <Field key={key} label={label}>
                  <Input name={key} defaultValue={values[key] ?? ""} placeholder={placeholder} />
                </Field>
              ))}
            </FieldGrid>
          </div>
        </div>

        <div style={{ display: active === "live" ? "block" : "none" }}>
          <div style={panelStyle}>
            <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginBottom: "1.125rem" }}>Controla a caixa AO VIVO que aparece na home durante a transmissão de sábado.</p>
            <Field label="Mostrar a caixa na home?" hint="Desative para tirar a caixa da home.">
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--admin-text-secondary)" }}>
                <input type="checkbox" name="is_live" defaultChecked={values.is_live === "true"} />
                Sim, mostrar a caixa na home
              </label>
            </Field>
            <Field label="Tipo da caixa" hint="Ao vivo mostra a URL da live e o selo AO VIVO; Replay mostra a URL do replay e o título Replay.">
              <Select name="live_box_type" defaultValue={values.live_box_type === "replay" ? "replay" : "live"}>
                <option value="live">Ao vivo</option>
                <option value="replay">Replay</option>
              </Select>
            </Field>
            <FieldGrid>
              {liveFields.map(({ key, label, placeholder }) => (
                <Field key={key} label={label}>
                  <Input name={key} defaultValue={values[key] ?? ""} placeholder={placeholder} />
                </Field>
              ))}
            </FieldGrid>
          </div>
        </div>

        <div style={{ display: active === "eleicoes" ? "block" : "none" }}>
          <div style={panelStyle}>
            <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginBottom: "1.125rem" }}>Bloco de apuração na home, com os dados oficiais do TSE.</p>
            <Field label="Mostrar o bloco de eleições na home?" hint="Desative depois da eleição para tirar o bloco da home. A página /eleicoes continua disponível.">
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--admin-text-secondary)" }}>
                <input type="checkbox" name="tse_widget_enabled" defaultChecked={values.tse_widget_enabled !== "false"} />
                Sim, mostrar o bloco de eleições
              </label>
            </Field>

            <div style={{ marginTop: "1.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--admin-border)" }}>
              <div style={{ fontSize: "0.8125rem", fontWeight: 800, color: "var(--admin-text)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "0.25rem" }}>
                Turno atual de cada corrida
              </div>
              <p style={{ fontSize: "0.75rem", color: "var(--admin-muted)", marginBottom: "0.875rem" }}>
                Só leitura — o site detecta sozinho quando uma corrida vai pro 2º turno, direto nos dados do TSE. Nada aqui precisa ser ajustado manualmente.
              </p>
              <div style={{ border: "1px solid var(--admin-border)", borderRadius: "0.75rem", overflow: "hidden" }}>
                {electionsStatus.map((row, i) => (
                  <div
                    key={row.label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      padding: "0.625rem 0.875rem",
                      borderTop: i > 0 ? "1px solid var(--admin-border)" : "none",
                      backgroundColor: "var(--admin-surface)",
                      flexWrap: "wrap",
                    }}
                  >
                    <span style={{ fontSize: "0.8125rem", fontWeight: 700, color: "var(--admin-text)", minWidth: "13rem" }}>{row.label}</span>
                    <span
                      style={{
                        fontSize: "0.6875rem",
                        fontWeight: 800,
                        padding: "0.0625rem 0.4375rem",
                        borderRadius: "0.25rem",
                        backgroundColor: row.round === 2 ? "#FACC15" : "var(--admin-border-strong)",
                        color: row.round === 2 ? "#1F2937" : "var(--admin-text-secondary)",
                      }}
                    >
                      {row.round === 2 ? "2º turno" : "1º turno"}
                    </span>
                    <span style={{ fontSize: "0.8125rem", color: "var(--admin-text-secondary)", flex: 1, minWidth: "12rem" }}>{row.statusText}</span>
                    <span style={{ fontSize: "0.75rem", color: "var(--admin-faint)" }}>{row.sectionsPct}% apurado</span>
                  </div>
                ))}
                {electionsStatus.length === 0 && (
                  <div style={{ padding: "0.875rem", fontSize: "0.8125rem", color: "var(--admin-faint)" }}>Sem dados do TSE no momento.</div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: active === "esportes" ? "block" : "none" }}>
          <div style={panelStyle}>
            <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginBottom: "1.125rem" }}>
              Jogos ao vivo (API-Football, requer a variável de ambiente API_FOOTBALL_KEY), classificação completa e jogos por clube (lidos de páginas públicas do api-futebol.com.br) do Brasileirão Série A e Série B na home e em /esportes.
            </p>
            <Field label="Mostrar o bloco de esportes na home?" hint="A página /esportes continua disponível mesmo com o bloco desligado.">
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--admin-text-secondary)" }}>
                <input type="checkbox" name="sports_widget_enabled" defaultChecked={values.sports_widget_enabled !== "false"} />
                Sim, mostrar o bloco de esportes
              </label>
            </Field>
          </div>
        </div>

        <div style={{ display: active === "categorias" ? "block" : "none" }}>
          <div style={panelStyle}>
            <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginBottom: "1.125rem" }}>
              Categorias usadas nos artigos, na barra de categorias e nas páginas de conteúdo. Mudanças aqui salvam na hora, sem precisar clicar em &quot;Salvar alterações&quot; no fim da página.
            </p>
            <CategoriesManager categories={categories} articleCounts={articleCounts} />
          </div>
        </div>

        <div style={{ display: active === "notificacoes" ? "block" : "none" }}>
          <div style={panelStyle}>
            <p style={{ fontSize: "0.8125rem", color: "var(--admin-muted)", marginBottom: "1.125rem" }}>
              Texto das notificações (sino do painel, e futuramente push) enviadas a colunistas e admins. Mudanças aqui salvam na hora, sem precisar clicar em &quot;Salvar alterações&quot; no fim da página.
            </p>
            <NotificationTemplatesManager templates={notificationTemplates} />
          </div>
        </div>

        <div style={{ display: active === "secoes" ? "block" : "none" }}>
          <div style={panelStyle}>
            <Field label="Mostrar a seção Na Mídia?" hint="Desative para ocultar a seção na home, o link no menu/rodapé e a página /na-midia, sem apagar as menções cadastradas.">
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--admin-text-secondary)" }}>
                <input type="checkbox" name="media_enabled" defaultChecked={values.media_enabled !== "false"} />
                Sim, mostrar a seção Na Mídia
              </label>
            </Field>
            <Field label='Mostrar a seção "O que dizem sobre o nosso trabalho"?' hint="Desative para ocultar os depoimentos na home, sem apagar os cadastrados.">
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--admin-text-secondary)" }}>
                <input type="checkbox" name="testimonials_enabled" defaultChecked={values.testimonials_enabled !== "false"} />
                Sim, mostrar os depoimentos
              </label>
            </Field>
            <Field label="Mostrar o Portfólio?" hint="Desative para ocultar o link no menu/rodapé e a página /portfolio, sem apagar os cases cadastrados.">
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--admin-text-secondary)" }}>
                <input type="checkbox" name="portfolio_enabled" defaultChecked={values.portfolio_enabled !== "false"} />
                Sim, mostrar o Portfólio
              </label>
            </Field>
            <Field label="Mostrar Cursos?" hint="Desative para ocultar o link no menu/rodapé e a página /cursos, sem apagar os cursos cadastrados.">
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--admin-text-secondary)" }}>
                <input type="checkbox" name="courses_enabled" defaultChecked={values.courses_enabled !== "false"} />
                Sim, mostrar Cursos
              </label>
            </Field>
            <Field label="Mostrar Institucional?" hint="Desative para ocultar o link no menu/rodapé e a página /institucional, sem apagar os posts cadastrados.">
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--admin-text-secondary)" }}>
                <input type="checkbox" name="institucional_enabled" defaultChecked={values.institucional_enabled !== "false"} />
                Sim, mostrar Institucional
              </label>
            </Field>
            <Field label="Mostrar o Festina Tools?" hint="Desative para tirar o Festina Tools do menu e fazer /festina-tools (e as 3 ferramentas) retornarem 404 — kill-switch do piloto, sem apagar nada.">
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--admin-text-secondary)" }}>
                <input type="checkbox" name="festina_tools_enabled" defaultChecked={values.festina_tools_enabled !== "false"} />
                Sim, mostrar o Festina Tools
              </label>
            </Field>
            <Field label="Mostrar o Festina AI Lab?" hint="Desative para tirar o Festina AI Lab do menu e fazer /laboratorio-ia (e as 4 ferramentas) retornarem 404 — kill-switch, sem apagar nada.">
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--admin-text-secondary)" }}>
                <input type="checkbox" name="ai_lab_enabled" defaultChecked={values.ai_lab_enabled !== "false"} />
                Sim, mostrar o Festina AI Lab
              </label>
            </Field>
            <Field label="Mostrar a Festina Academy?" hint="Desative para tirar a Festina Academy do menu e fazer /academy (e os cursos) retornarem 404 — kill-switch, sem apagar nada.">
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--admin-text-secondary)" }}>
                <input type="checkbox" name="academy_enabled" defaultChecked={values.academy_enabled !== "false"} />
                Sim, mostrar a Festina Academy
              </label>
            </Field>
          </div>
        </div>

        <div style={{ marginTop: "1.5rem" }}>
          <SubmitButton>Salvar alterações</SubmitButton>
        </div>
      </form>
      )}
    </div>
  );
}
