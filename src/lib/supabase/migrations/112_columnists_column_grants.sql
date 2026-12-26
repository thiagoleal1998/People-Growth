-- Security fix (audit item 2/9/14): "Columnists manage their own profile"
-- (010_user_roles.sql:57-59, renamed in 071_rename_author_to_columnist.sql)
-- scopes WHICH ROW a columnist/equipe session can touch via RLS, but never
-- restricted WHICH COLUMN — so any authenticated columnist could call
-- supabase.from('columnists').update({ is_founder: true }).eq('id', ownId)
-- directly from the browser (bypassing the app's forms entirely) and RLS
-- would allow it, since it's their own row. is_founder gates the C-level-only
-- Documentos/Financeiro/Drive/Relatorios section (current_user_is_founder(),
-- 088_finance.sql) and status can reactivate a deactivated account — neither
-- is self-service anywhere in the app's own UI.
--
-- Same column-grant allowlist pattern already used for
-- comments/internal_tickets/messages (021/022/074_*.sql): revoke the blanket
-- table-level UPDATE and grant back only the columns the columnist's own
-- profile-edit action (src/app/colunista/(dashboard)/perfil/actions.ts)
-- actually writes. The admin-only editor
-- (src/app/admin/(dashboard)/colunistas/actions.ts) now writes through the
-- service-role client instead, which bypasses this grant entirely, so admin
-- can still set is_founder/status/name/slug/email/order/org_chart_* as before.
REVOKE UPDATE ON columnists FROM authenticated;
GRANT UPDATE (
  gender, role_pt, role_en, tagline_pt, tagline_en, bio_pt, bio_en,
  milestones_pt, milestones_en, photo_url, linkedin_url, instagram_url,
  whatsapp_url, website_url, video_url, terms_accepted_at, terms_declined_at
) ON columnists TO authenticated;
