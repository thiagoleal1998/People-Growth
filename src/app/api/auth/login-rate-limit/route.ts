import { NextRequest, NextResponse } from "next/server";
import { getClientIp, checkRateLimit } from "@/lib/rate-limit";

// Supabase Auth already throttles sign-ins per IP (Dashboard → Authentication
// → Rate Limits), but that alone doesn't stop many IPs spreading attempts
// against one specific account. This adds a second, account-scoped bucket on
// top — checked by LoginForm before it ever calls signInWithPassword, so a
// locked-out attempt never reaches Supabase Auth at all.
export async function POST(req: NextRequest) {
  const { email } = (await req.json()) as { email?: unknown };
  if (typeof email !== "string" || !email) {
    return NextResponse.json({ error: "E-mail obrigatório." }, { status: 400 });
  }

  const ip = getClientIp(req);
  const normalizedEmail = email.trim().toLowerCase();

  const [byIp, byAccount] = await Promise.all([
    checkRateLimit(ip, "login", { maxAttempts: 20, windowMinutes: 15 }),
    checkRateLimit(`acct:${normalizedEmail}`, "login-account", { maxAttempts: 8, windowMinutes: 15 }),
  ]);

  if (byIp.limited || byAccount.limited) {
    return NextResponse.json({ error: "Muitas tentativas de login. Aguarde alguns minutos e tente novamente." }, { status: 429 });
  }

  return NextResponse.json({ success: true });
}
