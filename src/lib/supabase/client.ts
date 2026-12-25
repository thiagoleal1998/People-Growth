import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database.types";
import { REMEMBER_ME_COOKIE, withRememberMePolicy } from "./remember-me";

function parseDocumentCookies(): { name: string; value: string }[] {
  return document.cookie
    .split(";")
    .map((pair) => pair.trim())
    .filter(Boolean)
    .map((pair) => {
      const idx = pair.indexOf("=");
      return {
        name: decodeURIComponent(pair.slice(0, idx)),
        value: decodeURIComponent(pair.slice(idx + 1)),
      };
    });
}

function hasRememberMe(): boolean {
  return parseDocumentCookies().some((c) => c.name === REMEMBER_ME_COOKIE && c.value === "1");
}

function serializeCookie(name: string, value: string, options: Record<string, unknown>): string {
  let str = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;
  if (options.path) str += `; Path=${options.path}`;
  if (typeof options.maxAge === "number") str += `; Max-Age=${options.maxAge}`;
  if (options.domain) str += `; Domain=${options.domain}`;
  if (options.sameSite) str += `; SameSite=${options.sameSite}`;
  if (options.secure) str += "; Secure";
  return str;
}

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => parseDocumentCookies(),
        setAll: (
          cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>
        ) => {
          const remember = hasRememberMe();
          cookiesToSet.forEach(({ name, value, options }) => {
            document.cookie = serializeCookie(name, value, withRememberMePolicy(options, remember));
          });
        },
      },
    }
  );
}
