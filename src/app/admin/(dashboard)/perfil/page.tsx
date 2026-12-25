// Same reasoning as equipe/(dashboard)/perfil/page.tsx reusing this same
// component: an admin linked to a columnist_id (several are — they're also
// listed as founders/columnists on the public site) gets the full tabbed
// profile editor (photo, bio, portfolio, social links) exactly like the
// colunista panel; one without a link falls back to just password + 2FA,
// same as this page already does for an unlinked colunista/equipe account.
export { default } from "@/app/colunista/(dashboard)/perfil/page";
