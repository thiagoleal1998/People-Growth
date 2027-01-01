"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Field, Input, Textarea, Select, SubmitButton, FieldGrid } from "@/components/admin/ui";
import { ErrorBanner } from "@/components/admin/ErrorBanner";
import { ImageCropper } from "@/components/admin/ImageCropper";
import { alertDialog } from "@/components/admin/dialog-store";
import { ColumnistProjectsEditor } from "@/components/admin/ColumnistProjectsEditor";
import { upsertColumnist, upsertColumnistProject, deleteColumnistProject, reorderColumnistProjects } from "./actions";
import type { Columnist, ColumnistProject } from "@/types/database.types";

const TAGLINE_MAX = 80;

function TaglineField({ name, label, defaultValue }: { name: string; label: string; defaultValue: string }) {
  const [value, setValue] = useState(defaultValue);
  const remaining = TAGLINE_MAX - value.length;

  return (
    <Field
      label={label}
      hint={`Aparece na tira de colunistas, no lugar do cargo. ${remaining} caractere${remaining === 1 ? "" : "s"} restante${remaining === 1 ? "" : "s"}.`}
    >
      <Textarea
        name={name}
        rows={2}
        maxLength={TAGLINE_MAX}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        style={{ borderColor: remaining < 0 ? "#ef4444" : undefined }}
      />
    </Field>
  );
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
}

// Read-only — the columnist answers this themselves from their own panel
// (TermsGate), never editable from here. Just a way for the admin to see
// at a glance whether/when each columnist accepted.
function TermsAcceptanceStatus({ columnist }: { columnist: Columnist }) {
  const info = columnist.terms_accepted_at
    ? { label: `Aceito em ${formatDateTime(columnist.terms_accepted_at)}`, color: "#16A34A" }
    : columnist.terms_declined_at
      ? { label: `Recusado em ${formatDateTime(columnist.terms_declined_at)}`, color: "#dc2626" }
      : { label: "Pendente — ainda não respondeu", color: "var(--admin-muted)" };
  return (
    <Field label="Termo de Aceite" hint="Respondido pelo próprio colunista no painel dele, assim que ele entra.">
      <div style={{ fontSize: "0.875rem", fontWeight: 700, color: info.color }}>{info.label}</div>
    </Field>
  );
}

const tabs = [
  { id: "perfil", label: "Perfil" },
  { id: "bio", label: "Bio & Trajetória" },
  { id: "contato", label: "Contato & redes" },
  { id: "portfolio", label: "Portfólio" },
  { id: "config", label: "Configurações" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function ColumnistForm({ item, allColumnists, projects, instagramPostsText, imageError, initialTab }: { item?: Columnist; allColumnists?: Columnist[]; projects?: ColumnistProject[]; instagramPostsText?: string; imageError?: string; initialTab?: string }) {
  const action = upsertColumnist.bind(null, item?.id ?? null);
  const router = useRouter();
  const pathname = usePathname();
  const [active, setActive] = useState<TabId>(tabs.some((t) => t.id === initialTab) ? (initialTab as TabId) : "perfil");

  // The portfolio tab saves through its own server action (revalidatePath,
  // no redirect) instead of this page's own form submit — that refresh can
  // remount this client component, which would otherwise reset `active` back
  // to its default. Keeping the current tab in the URL means a remount reads
  // the right tab back instead of silently bouncing to "Perfil".
  function selectTab(id: TabId) {
    setActive(id);
    router.replace(`${pathname}?tab=${id}`, { scroll: false });
  }
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [croppedPreview, setCroppedPreview] = useState<string | null>(null);
  const [fetchingCurrentPhoto, setFetchingCurrentPhoto] = useState(false);
  const submitFileRef = useRef<HTMLInputElement>(null);

  function handlePicked(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) setPendingFile(file);
  }

  // Lets the admin re-crop/re-zoom the photo that's already saved without
  // having to find and re-upload the original file — fetches the existing
  // image back into a File so it can go through the exact same ImageCropper
  // flow as a freshly picked one.
  async function handleAdjustCurrentPhoto() {
    if (!item?.photo_url) return;
    setFetchingCurrentPhoto(true);
    try {
      const res = await fetch(item.photo_url);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      setPendingFile(new File([blob], "foto-atual.webp", { type: blob.type || "image/webp" }));
    } catch {
      await alertDialog("Não foi possível carregar a foto atual para ajustar. Tente enviar o arquivo de novo.");
    } finally {
      setFetchingCurrentPhoto(false);
    }
  }

  function handleCropConfirm(cropped: File) {
    const dt = new DataTransfer();
    dt.items.add(cropped);
    if (submitFileRef.current) submitFileRef.current.files = dt.files;
    setCroppedPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(cropped);
    });
    setPendingFile(null);
  }

  return (
    <div style={{ maxWidth: "900px" }}>
      <div style={{ marginBottom: "1.5rem" }}>
        <Link href="/admin/usuarios?tab=colunistas" style={{ color: "var(--admin-muted)", fontSize: "0.875rem", textDecoration: "none" }}>
          &larr; Voltar
        </Link>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--admin-text)", marginTop: "0.5rem" }}>
          {item ? "Editar colunista" : "Novo colunista"}
        </h1>
      </div>

      <div style={{ display: "flex", gap: "0.25rem", borderBottom: "1px solid var(--admin-border)", marginBottom: "1.75rem", flexWrap: "wrap" }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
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
                whiteSpace: "nowrap",
              }}
            >
              {tab.label}
            </button>
          ))}
      </div>

      {/* Portfólio lives outside this <form> on purpose — it's a separate
          table (columnist_projects) saved through its own server actions
          via ColumnistProjectsEditor, same reasoning as ChangePasswordCard
          living outside the profile form in MeuPerfilForm.tsx. */}
      <div style={{ display: active === "portfolio" ? "block" : "none" }}>
        {item ? (
          <div style={{ backgroundColor: "var(--admin-surface)", borderRadius: "1rem", border: "1px solid var(--admin-border)", padding: "1.75rem" }}>
            <ColumnistProjectsEditor
              columnistId={item.id}
              projects={projects ?? []}
              upsertAction={upsertColumnistProject}
              deleteAction={deleteColumnistProject}
              reorderAction={reorderColumnistProjects}
            />
          </div>
        ) : (
          <div style={{ color: "var(--admin-muted)", fontSize: "0.875rem" }}>Salve o colunista primeiro para poder adicionar projetos.</div>
        )}
      </div>

      <form action={action} style={{ display: active === "portfolio" ? "none" : "block" }}>
        <div style={{ backgroundColor: "var(--admin-surface)", borderRadius: "1rem", border: "1px solid var(--admin-border)", padding: "1.75rem" }}>
          <div style={{ display: active === "perfil" ? "block" : "none" }}>
            <FieldGrid>
              <Field label="Nome">
                <Input name="name" defaultValue={item?.name} required />
              </Field>
              <Field label="Gênero" hint='Usado para escrever "Sobre o colunista" ou "Sobre a colunista" corretamente na página do artigo.'>
                <Select name="gender" defaultValue={item?.gender ?? "masculino"}>
                  <option value="masculino">Masculino (o colunista)</option>
                  <option value="feminino">Feminino (a colunista)</option>
                  <option value="nao_binario">Não-binário</option>
                  <option value="genero_fluido">Gênero fluido</option>
                  <option value="agenero">Agênero</option>
                  <option value="prefiro_nao_dizer">Prefiro não dizer</option>
                </Select>
              </Field>
              <Field label="Slug" hint="Usado na URL da página do colunista — deixe em branco para gerar automaticamente">
                <Input name="slug" defaultValue={item?.slug ?? ""} />
              </Field>
              <Field label="Cargo (PT)" hint='Usado como reserva quando não há frase de destaque nem artigo publicado. Ex: "Especialista em Growth e Dados"'>
                <Input name="role_pt" defaultValue={item?.role_pt ?? ""} />
              </Field>
              <Field label="Cargo (EN)">
                <Input name="role_en" defaultValue={item?.role_en ?? ""} />
              </Field>
            </FieldGrid>
            <Field
              label="Foto"
              hint='Envie um arquivo (recomendado) — links copiados de redes sociais como Instagram costumam expirar depois de um tempo e a foto some sozinha. Depois de escolher o arquivo, você pode ajustar o posicionamento e o zoom antes de salvar. PNG, JPG ou WEBP, convertida automaticamente para WebP.'
            >
              {(croppedPreview ?? item?.photo_url) && (
                <div style={{ display: "flex", alignItems: "center", gap: "0.875rem", marginBottom: "0.625rem" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={croppedPreview ?? item?.photo_url ?? undefined}
                    alt="Foto atual"
                    style={{ width: "4rem", height: "4rem", borderRadius: "50%", objectFit: "cover", display: "block", border: "1px solid var(--admin-border)" }}
                  />
                  {!croppedPreview && item?.photo_url && (
                    <button
                      type="button"
                      onClick={handleAdjustCurrentPhoto}
                      disabled={fetchingCurrentPhoto}
                      style={{
                        padding: "0.5rem 0.875rem",
                        borderRadius: "0.5rem",
                        border: "1px solid var(--admin-border-strong)",
                        backgroundColor: "var(--admin-surface)",
                        color: "var(--admin-text)",
                        fontWeight: 600,
                        fontSize: "0.8125rem",
                        cursor: fetchingCurrentPhoto ? "default" : "pointer",
                        opacity: fetchingCurrentPhoto ? 0.6 : 1,
                      }}
                    >
                      {fetchingCurrentPhoto ? "Carregando..." : "Ajustar foto atual"}
                    </button>
                  )}
                </div>
              )}
              {/* This is the file the form actually submits — its contents are
                  set programmatically from the cropped result, never picked
                  directly by the browser's file dialog. */}
              <input ref={submitFileRef} type="file" name="photo_file" accept="image/png,image/jpeg,image/webp" style={{ display: "none" }} />
              <input className="admin-file-input" type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePicked} />
              <input type="hidden" name="current_photo_url" value={item?.photo_url ?? ""} />
              <ErrorBanner message={imageError} />
            </Field>
            {pendingFile && (
              <ImageCropper
                file={pendingFile}
                onCancel={() => setPendingFile(null)}
                onConfirm={handleCropConfirm}
              />
            )}
            <Field label="...ou URL da foto" hint="Alternativa ao envio de arquivo acima — use apenas um link estável (não expira), não um link temporário de rede social.">
              <Input name="photo_url" placeholder="https://..." />
            </Field>
            <FieldGrid>
              <TaglineField name="tagline_pt" label="Frase de destaque (PT)" defaultValue={item?.tagline_pt ?? ""} />
              <TaglineField name="tagline_en" label="Frase de destaque (EN)" defaultValue={item?.tagline_en ?? ""} />
            </FieldGrid>
          </div>

          <div style={{ display: active === "bio" ? "block" : "none" }}>
            <FieldGrid>
              <Field label="Bio (PT)">
                <Textarea name="bio_pt" rows={5} defaultValue={item?.bio_pt ?? ""} />
              </Field>
              <Field label="Bio (EN)">
                <Textarea name="bio_en" rows={5} defaultValue={item?.bio_en ?? ""} />
              </Field>
            </FieldGrid>
            <FieldGrid>
              <Field
                label="Trajetória / Marcos (PT)"
                hint='Aparece na página "Sobre" da pessoa. Um marco por linha, no formato "Ano | Descrição". Ex: 2022 | Fundou a People & Growth'
              >
                <Textarea name="milestones_pt" rows={5} defaultValue={item?.milestones_pt ?? ""} placeholder={"2022 | Fundou a People & Growth\n2024 | Expandiu a atuação para o mercado internacional"} />
              </Field>
              <Field label="Trajetória / Marcos (EN)" hint='Mesmo formato: "Year | Description".'>
                <Textarea name="milestones_en" rows={5} defaultValue={item?.milestones_en ?? ""} />
              </Field>
            </FieldGrid>
          </div>

          <div style={{ display: active === "contato" ? "block" : "none" }}>
            <FieldGrid>
              <Field label="E-mail">
                <Input name="email" type="email" defaultValue={item?.email ?? ""} />
              </Field>
              <Field label="LinkedIn (URL)">
                <Input name="linkedin_url" defaultValue={item?.linkedin_url ?? ""} />
              </Field>
              <Field label="Instagram (URL)">
                <Input name="instagram_url" defaultValue={item?.instagram_url ?? ""} />
              </Field>
              <Field label="WhatsApp (URL)" hint="Link completo, ex: https://wa.me/5511999999999">
                <Input name="whatsapp_url" defaultValue={item?.whatsapp_url ?? ""} />
              </Field>
              <Field label="Site (URL)">
                <Input name="website_url" defaultValue={item?.website_url ?? ""} />
              </Field>
              <Field label="Vídeo de apresentação (URL)" hint="Link do YouTube, Vimeo ou de um Reel do Instagram.">
                <Input name="video_url" defaultValue={item?.video_url ?? ""} />
              </Field>
            </FieldGrid>
            <Field label="Publicações do Instagram" hint="Um link de post/reel público por linha, até 6. Aparecem incorporados na página pública do colunista.">
              <Textarea name="instagram_posts" rows={4} defaultValue={instagramPostsText ?? ""} placeholder={"https://www.instagram.com/p/...\nhttps://www.instagram.com/reel/..."} />
            </Field>
            <FieldGrid>
              <Field label="Mensagem ao compartilhar o cartão (PT)" hint='Usada no botão "Compartilhar no WhatsApp" do cartão de visita digital (/cartao/{slug}). Em branco, usa uma mensagem padrão. O link do cartão é adicionado automaticamente no final.'>
                <Textarea name="whatsapp_share_message_pt" rows={2} defaultValue={item?.whatsapp_share_message_pt ?? ""} placeholder={`Conheça o trabalho de ${item?.name ?? "..."} no Grupo Festina:`} />
              </Field>
              <Field label="Mensagem ao compartilhar o cartão (EN)">
                <Textarea name="whatsapp_share_message_en" rows={2} defaultValue={item?.whatsapp_share_message_en ?? ""} />
              </Field>
            </FieldGrid>
            {item?.slug && (
              <a
                href={`/pt/cartao/${item.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: "inline-flex", alignItems: "center", gap: "0.375rem", color: "#315E9C", fontWeight: 700, fontSize: "0.8125rem", textDecoration: "none" }}
              >
                Ver cartão de visita digital →
              </a>
            )}
          </div>

          <div style={{ display: active === "config" ? "block" : "none" }}>
            <FieldGrid>
              <Field label="Ordem">
                <Input name="order" type="number" defaultValue={item?.order ?? 0} />
              </Field>
              <Field label="Status">
                <Select name="status" defaultValue={item?.status ?? "active"}>
                  <option value="active">Ativo</option>
                  <option value="inactive">Inativo</option>
                </Select>
              </Field>
            </FieldGrid>
            <Field label="Fundador" hint='Só os fundadores aparecem na grade principal da página "Sobre" (/sobre). Demais colunistas/colunistas continuam aparecendo normalmente em Colunistas, na tira da home e nos artigos.'>
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--admin-text-secondary)" }}>
                <input type="checkbox" name="is_founder" defaultChecked={item?.is_founder ?? false} />
                É um dos fundadores do Festina
              </label>
            </Field>
            <FieldGrid>
              <Field label="Cargo no organograma" hint='Aparece na caixinha do Organograma (A empresa). Ex: "CEO", "CMO", "Social Media Manager". Em branco, usa o Cargo (PT) da aba Perfil se reconhecer CEO/CMO/CCAO nele.'>
                <Input name="org_chart_role" defaultValue={item?.org_chart_role ?? ""} />
              </Field>
              <Field label="Reporta para" hint="Se escolhido, essa pessoa aparece numa caixinha abaixo da pessoa selecionada no Organograma — além de continuar aparecendo normalmente em Colunistas.">
                <Select name="org_chart_manager_id" defaultValue={item?.org_chart_manager_id ?? ""}>
                  <option value="">Ninguém</option>
                  {(allColumnists ?? []).filter((c) => c.id !== item?.id).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
              </Field>
            </FieldGrid>
            <Field
              label="Assinatura (para certificados)"
              hint="Imagem da assinatura (PNG com fundo transparente, recomendado) — usada quando esta pessoa assina um certificado da Festina Academy, como instrutor do curso ou como CCAO."
            >
              {item?.signature_url && (
                <div style={{ marginBottom: "0.625rem" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.signature_url} alt="Assinatura atual" style={{ height: "2.5rem", display: "block" }} />
                </div>
              )}
              <input className="admin-file-input" type="file" name="signature_file" accept="image/png,image/jpeg,image/webp" />
              <input type="hidden" name="current_signature_url" value={item?.signature_url ?? ""} />
            </Field>
            {item && <TermsAcceptanceStatus columnist={item} />}
          </div>
        </div>

        <div style={{ marginTop: "1.5rem" }}>
          <SubmitButton>{item ? "Salvar alterações" : "Criar colunista"}</SubmitButton>
        </div>
      </form>
    </div>
  );
}
