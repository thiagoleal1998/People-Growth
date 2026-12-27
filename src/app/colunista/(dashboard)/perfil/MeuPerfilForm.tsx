"use client";

import { useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Linkedin, Instagram, Award } from "lucide-react";
import { Field, Input, Textarea, Select, SubmitButton } from "@/components/admin/ui";
import { ErrorBanner } from "@/components/admin/ErrorBanner";
import { ImageCropper } from "@/components/admin/ImageCropper";
import { parseMilestones } from "@/lib/founder-data";
import { updateOwnColumnistProfile, upsertOwnColumnistProject, deleteOwnColumnistProject, reorderOwnColumnistProjects } from "./actions";
import { ChangePasswordCard } from "./ChangePasswordCard";
import { MfaSettingsCard } from "@/components/admin/MfaSettingsCard";
import { ColumnistProjectsEditor } from "@/components/admin/ColumnistProjectsEditor";
import type { Columnist, ColumnistProject } from "@/types/database.types";

const tabs = [
  { id: "foto", label: "Foto e identidade" },
  { id: "destaque", label: "Destaque" },
  { id: "bio", label: "Bio e trajetória" },
  { id: "redes", label: "Redes sociais" },
  { id: "portfolio", label: "Portfólio" },
  { id: "seguranca", label: "Segurança" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function MeuPerfilForm({ columnist, projects, instagramPostsText, photoError, initialTab }: { columnist: Columnist | null; projects?: ColumnistProject[]; instagramPostsText?: string; photoError?: string; initialTab?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [active, setActive] = useState<TabId>(tabs.some((t) => t.id === initialTab) ? (initialTab as TabId) : "foto");

  // Portfólio saves through upsertOwnColumnistProject's own revalidatePath
  // (no redirect), which can remount this client component — keeping the
  // current tab in the URL means a remount reads it back instead of
  // bouncing to "Foto e identidade".
  function selectTab(id: TabId) {
    setActive(id);
    router.replace(`${pathname}?tab=${id}`, { scroll: false });
  }
  const [photoPreview, setPhotoPreview] = useState<string | null>(columnist?.photo_url ?? null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [taglinePt, setTaglinePt] = useState(columnist?.tagline_pt ?? "");
  const [bioPt, setBioPt] = useState(columnist?.bio_pt ?? "");
  const [milestonesPt, setMilestonesPt] = useState(columnist?.milestones_pt ?? "");
  const taglineRemaining = 80 - taglinePt.length;
  const milestones = parseMilestones(milestonesPt);
  const submitFileRef = useRef<HTMLInputElement>(null);

  function handlePhotoPicked(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) setPendingFile(file);
  }

  function handleCropConfirm(cropped: File) {
    const dt = new DataTransfer();
    dt.items.add(cropped);
    if (submitFileRef.current) submitFileRef.current.files = dt.files;
    setPhotoPreview((prev) => {
      if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
      return URL.createObjectURL(cropped);
    });
    setPendingFile(null);
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "1.5rem", alignItems: "start" }} className="perfil-grid">
      <div>
        {/* Outside the form on purpose — it also switches ChangePasswordCard below,
            which has its own standalone action and isn't part of this form at all. */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.25rem" }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              style={{
                padding: "0.4375rem 0.875rem",
                borderRadius: "0.5rem",
                border: `1px solid ${active === tab.id ? "#315E9C" : "#e2e8f0"}`,
                backgroundColor: active === tab.id ? "rgba(49, 94, 156,0.08)" : "white",
                color: active === tab.id ? "#315E9C" : "#64748b",
                fontWeight: 700,
                fontSize: "0.8125rem",
                cursor: "pointer",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

      {/* Shown, not unmounted, when on another tab — so a photo already cropped
          (its File only lives in the DOM input, not in React state) survives a
          trip through the other tabs instead of silently being lost. */}
      <div style={{ display: active === "seguranca" ? "block" : "none" }}>
        <ChangePasswordCard />
        <MfaSettingsCard />
      </div>

      <div style={{ display: active === "portfolio" ? "block" : "none" }}>
        {columnist ? (
          <div style={{ backgroundColor: "white", borderRadius: "1rem", border: "1px solid #eef1f4", padding: "1.75rem" }}>
            <ColumnistProjectsEditor
              columnistId={columnist.id}
              projects={projects ?? []}
              upsertAction={upsertOwnColumnistProject}
              deleteAction={deleteOwnColumnistProject}
              reorderAction={reorderOwnColumnistProjects}
            />
          </div>
        ) : (
          <div style={{ color: "#64748b", fontSize: "0.875rem" }}>Seu login ainda não está vinculado a um perfil de colunista.</div>
        )}
      </div>

      <form action={updateOwnColumnistProfile} style={{ display: active === "seguranca" || active === "portfolio" ? "none" : "block", backgroundColor: "white", borderRadius: "1rem", border: "1px solid #eef1f4", padding: "1.75rem" }}>
        <input type="hidden" name="active_tab" value={active} />

        <div style={{ display: active === "foto" ? "block" : "none" }}>
        <Field label="Foto" hint="PNG, JPG ou WEBP. É a foto usada na tira de colunistas da home e na sua página de perfil. Depois de escolher o arquivo, dá pra ajustar o posicionamento e o zoom antes de salvar.">
          {photoPreview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoPreview}
              alt="Foto atual"
              style={{ width: "4rem", height: "4rem", borderRadius: "50%", objectFit: "cover", display: "block", marginBottom: "0.625rem" }}
            />
          )}
          {/* The file the form actually submits — populated from the cropped
              result, never picked directly by the browser's file dialog. */}
          <input ref={submitFileRef} type="file" name="photo_file" accept="image/png,image/jpeg,image/webp" style={{ display: "none" }} />
          <input className="admin-file-input" type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePhotoPicked} />
          <ErrorBanner message={photoError} />
        </Field>
        {pendingFile && (
          <ImageCropper file={pendingFile} onCancel={() => setPendingFile(null)} onConfirm={handleCropConfirm} />
        )}

        <Field label="Gênero" hint='Usado para escrever "Sobre o colunista" ou "Sobre a colunista" corretamente nas suas páginas de artigo.'>
          <Select name="gender" defaultValue={columnist?.gender ?? "masculino"}>
            <option value="masculino">Masculino (o colunista)</option>
            <option value="feminino">Feminino (a colunista)</option>
            <option value="nao_binario">Não-binário</option>
            <option value="genero_fluido">Gênero fluido</option>
            <option value="agenero">Agênero</option>
            <option value="prefiro_nao_dizer">Prefiro não dizer</option>
          </Select>
        </Field>
        </div>

        <div style={{ display: active === "destaque" ? "block" : "none" }}>
        <Field
          label="Frase de destaque (PT)"
          hint={`Aparece na home, embaixo do seu nome na tira de colunistas — substitui o cargo ali. Ex: "Estratégia, dados e IA para negócios que querem crescer de verdade". ${taglineRemaining} caractere${taglineRemaining === 1 ? "" : "s"} restante${taglineRemaining === 1 ? "" : "s"}.`}
        >
          <Textarea
            name="tagline_pt"
            rows={2}
            maxLength={80}
            value={taglinePt}
            onChange={(e) => setTaglinePt(e.target.value)}
          />
        </Field>
        <Field label="Frase de destaque (EN)" hint="Mesma ideia, em inglês. Deixe em branco se o site em inglês puder repetir a frase em português.">
          <Textarea name="tagline_en" rows={2} maxLength={80} defaultValue={columnist?.tagline_en ?? ""} />
        </Field>

        <Field label="Cargo (PT)" hint='Usado como reserva quando você não tem uma frase de destaque nem artigo publicado ainda. Ex: "Especialista em Growth e Dados".'>
          <Input name="role_pt" defaultValue={columnist?.role_pt ?? ""} />
        </Field>
        <Field label="Cargo (EN)" hint="Mesma ideia, em inglês.">
          <Input name="role_en" defaultValue={columnist?.role_en ?? ""} />
        </Field>
        </div>

        <div style={{ display: active === "bio" ? "block" : "none" }}>
        <Field
          label="Bio (PT)"
          hint='Um parágrafo maior sobre você, exibido na sua página "Sobre" completa. Ex: "Empreendedor e especialista em growth, ajudo empresas a crescerem com dados e tecnologia há mais de 10 anos."'
        >
          <Textarea name="bio_pt" rows={5} value={bioPt} onChange={(e) => setBioPt(e.target.value)} />
        </Field>
        <Field label="Bio (EN)" hint="Mesmo texto, em inglês.">
          <Textarea name="bio_en" rows={5} defaultValue={columnist?.bio_en ?? ""} />
        </Field>

        <Field
          label="Trajetória / Marcos (PT)"
          hint='Aparece como uma linha do tempo na sua página "Sobre". Um marco por linha, no formato "Ano | Descrição". Ex: "2019 | Comecei minha carreira em marketing digital" — cada linha vira um item da linha do tempo.'
        >
          <Textarea name="milestones_pt" rows={4} value={milestonesPt} onChange={(e) => setMilestonesPt(e.target.value)} placeholder={"2019 | Comecei minha carreira em marketing digital\n2024 | Entrei para a People & Growth"} />
        </Field>
        <Field label="Trajetória / Marcos (EN)" hint='Mesmo formato: "Year | Description", uma por linha.'>
          <Textarea name="milestones_en" rows={4} defaultValue={columnist?.milestones_en ?? ""} />
        </Field>
        </div>

        <div style={{ display: active === "redes" ? "block" : "none" }}>
        <Field label="LinkedIn (URL)" hint="Link completo do seu perfil.">
          <Input name="linkedin_url" defaultValue={columnist?.linkedin_url ?? ""} placeholder="https://linkedin.com/in/seu-usuario" />
        </Field>
        <Field label="Instagram (URL)" hint="Link completo do seu perfil.">
          <Input name="instagram_url" defaultValue={columnist?.instagram_url ?? ""} placeholder="https://instagram.com/seu-usuario" />
        </Field>
        <Field label="WhatsApp (URL)" hint="Link completo, ex: https://wa.me/5511999999999">
          <Input name="whatsapp_url" defaultValue={columnist?.whatsapp_url ?? ""} placeholder="https://wa.me/5511999999999" />
        </Field>
        <Field label="Site (URL)" hint="Seu site pessoal ou portfólio, se tiver um.">
          <Input name="website_url" defaultValue={columnist?.website_url ?? ""} placeholder="https://seusite.com" />
        </Field>
        <Field label="Vídeo de apresentação (URL)" hint="Link do YouTube, Vimeo ou de um Reel do Instagram.">
          <Input name="video_url" defaultValue={columnist?.video_url ?? ""} placeholder="https://youtube.com/watch?v=..." />
        </Field>
        <Field label="Publicações do Instagram" hint="Um link de post/reel público por linha, até 6. Aparecem incorporados na sua página pública.">
          <Textarea name="instagram_posts" rows={4} defaultValue={instagramPostsText ?? ""} placeholder={"https://www.instagram.com/p/...\nhttps://www.instagram.com/reel/..."} />
        </Field>
        <Field label="Mensagem ao compartilhar seu cartão (PT)" hint='Usada no botão "Compartilhar no WhatsApp" do seu cartão de visita digital. Em branco, usa uma mensagem padrão. O link do cartão é adicionado automaticamente no final.'>
          <Textarea name="whatsapp_share_message_pt" rows={2} defaultValue={columnist?.whatsapp_share_message_pt ?? ""} placeholder="Conheça meu trabalho no Grupo Festina:" />
        </Field>
        <Field label="Mensagem ao compartilhar seu cartão (EN)">
          <Textarea name="whatsapp_share_message_en" rows={2} defaultValue={columnist?.whatsapp_share_message_en ?? ""} />
        </Field>
        </div>

        <SubmitButton>Salvar alterações</SubmitButton>
      </form>
      </div>

      <div style={{ position: "sticky", top: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
        {columnist?.slug && (
          <div style={{ backgroundColor: "#f8fafc", borderRadius: "1rem", border: "1px solid #eef1f4", padding: "1.25rem" }}>
            <p style={{ fontSize: "0.6875rem", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.625rem" }}>
              Cartão de visita digital
            </p>
            <p style={{ color: "#475569", fontSize: "0.75rem", lineHeight: 1.4, marginBottom: "0.75rem" }}>
              Uma página só com seus contatos e links para artigos/portfólio — ótima para compartilhar.
            </p>
            <a
              href={`/pt/cartao/${columnist.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", color: "#315E9C", fontWeight: 700, fontSize: "0.8125rem", textDecoration: "none" }}
            >
              Ver meu cartão →
            </a>
          </div>
        )}
        <div style={{ backgroundColor: "#f8fafc", borderRadius: "1rem", border: "1px solid #eef1f4", padding: "1.25rem" }}>
          <p style={{ fontSize: "0.6875rem", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.875rem" }}>
            Prévia — tira de colunistas (home)
          </p>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
            <div
              style={{
                width: "3.5rem",
                height: "3.5rem",
                borderRadius: "0.375rem",
                flexShrink: 0,
                background: photoPreview ? `url("${photoPreview}") center/cover` : "linear-gradient(135deg, #315E9C, #C89A4A)",
              }}
            />
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.8125rem", color: "#315E9C", marginBottom: "0.25rem" }}>
                {columnist?.name ?? "Seu nome"}
              </div>
              <div style={{ color: "#475569", fontSize: "0.75rem", lineHeight: 1.35 }}>
                {taglinePt.trim() || "Sua frase de destaque aparece aqui"}
              </div>
            </div>
          </div>
        </div>

        <div style={{ backgroundColor: "#0d1b2a", borderRadius: "1rem", padding: "1.25rem" }}>
          <p style={{ fontSize: "0.6875rem", fontWeight: 700, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.875rem" }}>
            Prévia — página &quot;Sobre&quot;
          </p>
          <div style={{ display: "flex", gap: "0.875rem", alignItems: "flex-start", marginBottom: "0.875rem" }}>
            <div
              style={{
                width: "3rem",
                height: "3rem",
                borderRadius: "50%",
                flexShrink: 0,
                background: photoPreview ? `url("${photoPreview}") center/cover` : "linear-gradient(135deg, #315E9C, #C89A4A)",
              }}
            />
            <div style={{ color: "white", fontWeight: 800, fontSize: "0.9375rem", marginTop: "0.375rem" }}>
              {columnist?.name ?? "Seu nome"}
            </div>
          </div>
          {taglinePt.trim() && (
            <p style={{ color: "#C89A4A", fontSize: "0.8125rem", fontStyle: "italic", marginBottom: "0.75rem" }}>
              &ldquo;{taglinePt.trim()}&rdquo;
            </p>
          )}
          <p style={{ color: "rgba(255,255,255,0.65)", fontSize: "0.8125rem", lineHeight: 1.6 }}>
            {bioPt.trim() || "Sua bio aparece aqui, contando sua trajetória para quem visita a página Sobre."}
          </p>
          <div style={{ display: "flex", gap: "0.625rem", marginTop: "0.875rem", marginBottom: milestones.length > 0 ? "1.125rem" : 0 }}>
            <Linkedin size={15} color="rgba(255,255,255,0.4)" />
            <Instagram size={15} color="rgba(255,255,255,0.4)" />
          </div>

          {milestones.length > 0 && (
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "1rem" }}>
              <p style={{ fontSize: "0.6875rem", fontWeight: 700, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
                Trajetória
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {milestones.map((m, i) => (
                  <div key={i} style={{ display: "flex", gap: "0.625rem", alignItems: "flex-start" }}>
                    <div
                      style={{
                        width: "1.5rem",
                        height: "1.5rem",
                        borderRadius: "50%",
                        backgroundColor: "#315E9C",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Award size={9} color="white" />
                    </div>
                    <div>
                      <div style={{ color: "white", fontWeight: 700, fontSize: "0.75rem" }}>{m.year}</div>
                      <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.75rem", lineHeight: 1.4 }}>{m.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 780px) {
          .perfil-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
