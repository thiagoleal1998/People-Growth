import { NextRequest, NextResponse, after } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getClientIp, checkRateLimit, looksLikeBot } from "@/lib/rate-limit";
import { sendAdminNotification } from "@/lib/email";
import type { Database } from "@/types/database.types";

type LeadInsert = Database["public"]["Tables"]["leads"]["Insert"];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, service, message, website, renderedAt } = body as Record<string, unknown>;

    // Honeypot / too-fast submission — pretend it worked so bots don't adapt.
    if (looksLikeBot(website, renderedAt)) {
      return NextResponse.json({ success: true });
    }

    if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string" || !name || !email || !message) {
      return NextResponse.json({ error: "Campos obrigatórios faltando." }, { status: 400 });
    }

    const ip = getClientIp(req);
    const { limited } = await checkRateLimit(ip, "contact", { maxAttempts: 5, windowMinutes: 60 });
    if (limited) {
      return NextResponse.json({ error: "Muitas tentativas. Tente novamente mais tarde." }, { status: 429 });
    }

    const supabase = await createAdminClient();

    const payload: LeadInsert = {
      name,
      email,
      phone: typeof phone === "string" && phone ? phone : null,
      service_interest: typeof service === "string" && service ? service : null,
      message,
      source: "contact_form",
      status: "new",
      notes: null,
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("leads").insert(payload);

    if (error) throw error;

    after(async () => {
      const { data: config } = await (supabase as any).from("site_config").select("value").eq("key", "contact_email").maybeSingle();
      const adminEmail = config?.value;
      if (adminEmail) {
        await sendAdminNotification(
          adminEmail,
          `Novo contato pelo site — ${name}`,
          `<p>Novo lead pelo formulário de contato:</p>
           <p><strong>Nome:</strong> ${name}<br/>
           <strong>E-mail:</strong> ${email}<br/>
           ${payload.phone ? `<strong>WhatsApp:</strong> ${payload.phone}<br/>` : ""}
           ${payload.service_interest ? `<strong>Assunto:</strong> ${payload.service_interest}<br/>` : ""}
           </p>
           <p><strong>Mensagem:</strong><br/>${message.replace(/\n/g, "<br/>")}</p>
           <p><a href="${process.env.NEXT_PUBLIC_SITE_URL ?? "https://grupofestina.com.br"}/admin/leads">Ver no painel</a></p>`
        );
      }
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
