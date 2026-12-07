"use server";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/ratelimit";
import { extractCode } from "@/lib/codes";

export async function verifyCode(raw) {
  const code = extractCode(raw);
  if (!code) return { ok: false, reason: "invalid" };
  if (!isSupabaseConfigured()) return { ok: false, reason: "not_found" };
  if (!(await rateLimit("verify", 20, 60_000))) return { ok: false, reason: "too_many" };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("verify_code", { p_code: code });
  if (error || !data) return { ok: false, reason: "not_found" };
  return data;
}
