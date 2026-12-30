import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";

/** The lowest-friction alternative to the contact form — a direct DM to the
 * configured WhatsApp number (site_config.whatsapp), prefilled with context.
 * SocialSidebar already links to this same number, but it's desktop-only
 * (hidden below 768px), so this is the one place mobile visitors — most of
 * the traffic in Brazil — see it on the pages whose whole job is converting
 * a visitor into a lead. */
export function WhatsAppContactCta({
  whatsappNumber,
  prefillText,
  ctaLabel,
  hintLabel,
  buttonLabel,
}: {
  whatsappNumber: string | null;
  prefillText: string;
  ctaLabel: string;
  hintLabel: string;
  buttonLabel: string;
}) {
  if (!whatsappNumber) return null;
  const href = `https://wa.me/${whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(prefillText)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.875rem",
        textDecoration: "none",
        padding: "1.125rem 1.25rem",
        borderRadius: "1rem",
        backgroundColor: "rgba(37,211,102,0.08)",
        border: "1px solid rgba(37,211,102,0.3)",
        marginBottom: "1.5rem",
      }}
    >
      <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "2.75rem", height: "2.75rem", borderRadius: "50%", backgroundColor: "#25D366", color: "white", flexShrink: 0 }}>
        <WhatsAppIcon size={22} />
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", color: "var(--site-text)", fontWeight: 700, fontSize: "0.9375rem" }}>
          {ctaLabel}
        </span>
        <span style={{ display: "block", color: "var(--site-muted)", fontSize: "0.8125rem" }}>
          {hintLabel}
        </span>
      </span>
      <span
        style={{
          flexShrink: 0,
          backgroundColor: "#25D366",
          color: "#0a3d26",
          fontWeight: 800,
          fontSize: "0.8125rem",
          padding: "0.5rem 1rem",
          borderRadius: "9999px",
          whiteSpace: "nowrap",
        }}
      >
        {buttonLabel}
      </span>
    </a>
  );
}
