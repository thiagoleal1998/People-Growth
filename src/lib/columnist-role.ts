// Sniff do cargo curto (CEO/CCAO/CMO) de um colunista — extraído de
// OrganogramaCard.tsx pra ser reaproveitado por src/lib/academy/
// certificate.ts (achar "o CCAO" pra assinar certificados). org_chart_role
// é a override manual (campo "Organograma" no form de colunista) — qualquer
// um pode ter um, não só sócios. Cai pra sniffar role_pt/role_en quando
// vazio, pra colunistas antigos continuarem funcionando sem precisar
// reeditar nada. Checa os dois idiomas (não só role_pt): uma edição pode
// reescrever o português sem a sigla (ex: role_pt virar "Diretor de Assuntos
// Corporativos" sem "CCAO") enquanto role_en mantém — depender de um campo
// só faria o badge sumir silenciosamente.
export function shortColumnistRole(columnist: { role_pt?: string | null; role_en?: string | null; org_chart_role?: string | null }): string | null {
  if (columnist.org_chart_role?.trim()) return columnist.org_chart_role.trim();
  const text = `${columnist.role_pt ?? ""} ${columnist.role_en ?? ""}`;
  if (text.includes("CEO")) return "CEO";
  if (text.includes("CCAO")) return "CCAO";
  if (text.includes("CMO")) return "CMO";
  return null;
}
