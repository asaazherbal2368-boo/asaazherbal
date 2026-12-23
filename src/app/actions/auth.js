"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/ratelimit";
import { siteUrl } from "@/lib/drive";
import { deviceId, getKeys, saveKeys, setDevice, setUnlocked } from "@/lib/admin-lock";

const Login = z.object({ email: z.string().trim().email().max(200), password: z.string().min(8).max(200) });
const Email = z.string().trim().email().max(200);
const Signup = Login.extend({ name: z.string().trim().min(2).max(120) });

function safeNext(n) {
  // "/\\evil.com" is read by browsers as another site, so only plain local paths are allowed.
  return typeof n === "string" && /^\/(?![\/\\])/.test(n) ? n : "/account";
}

export async function login(_prev, formData) {
  if (!isSupabaseConfigured()) return { error: "not_ready" };
  if (!(await rateLimit("login", 10, 10 * 60_000))) return { error: "too_many" };
  const parsed = Login.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "invalid" };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error?.code === "email_not_confirmed") return { error: "unconfirmed", email: parsed.data.email };
  if (error) return { error: error.status === 429 ? "too_many" : "invalid" };
  // The store login is for buyers. The admin signs in at /admin.
  if ((await roleOf(supabase, data.user.id)) === "admin") {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "invalid" };
  }
  redirect(safeNext(formData.get("next")));
}

async function roleOf(supabase, id) {
  const { data } = await supabase.from("profiles").select("role").eq("id", id).single();
  return data?.role;
}

export async function adminLogin(_prev, formData) {
  if (!isSupabaseConfigured()) return { error: "invalid" };
  if (!(await rateLimit("admin-login", 8, 10 * 60_000))) return { error: "too_many" };
  const parsed = Login.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "invalid" };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: error.status === 429 ? "too_many" : "invalid" };
  if ((await roleOf(supabase, data.user.id)) !== "admin") {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "invalid" };
  }
  await setUnlocked(data.user.id); // the password also opens a locked phone
  // Fingerprint keys were cleared by a password change: the dashboard offers to turn it on again.
  const device = await deviceId();
  if (device && !Object.hasOwn(await getKeys(data.user.id), device)) await setDevice(null);
  const next = String(formData.get("next") || "");
  redirect(/^\/admin(\/[\w/-]*)?$/.test(next) ? next : "/admin");
}

// Common slips of the big mail providers. A link sent to them never reaches the buyer.
const TYPOS = [
  [/^(gmai|gmial|gmal|gamil|gnail|gmil|gmaill|gmaul|gimail|gemail)\.com$|^gmail\.(con|co|cm|om|comm|cmo|pk)$/i, "gmail.com"],
  [/^(yaho|yahooo|yhoo|yaoo)\.com$|^yahoo\.(con|cm|om)$/i, "yahoo.com"],
  [/^(hotmial|hotmai|hotmal|hotmil)\.com$|^hotmail\.(con|cm|om)$/i, "hotmail.com"],
  [/^(outlok|outloo|outlock)\.com$|^outlook\.(con|cm|om)$/i, "outlook.com"],
];
function emailFix(email) {
  const [user, domain] = email.split("@");
  const hit = TYPOS.find(([re]) => re.test(domain));
  return hit ? `${user}@${hit[1]}` : null;
}

export async function signup(_prev, formData) {
  if (!isSupabaseConfigured()) return { error: "not_ready" };
  if (!(await rateLimit("signup", 5, 60 * 60_000))) return { error: "too_many" };
  const parsed = Signup.safeParse({ email: formData.get("email"), password: formData.get("password"), name: formData.get("name") });
  if (!parsed.success) return { error: "invalid" };
  const fix = emailFix(parsed.data.email);
  if (fix) return { error: "typo", email: fix, name: parsed.data.name };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.name }, emailRedirectTo: `${siteUrl()}/auth/callback` },
  });
  if (error) return { error: error.status === 429 ? "too_many" : "signup_failed" };
  if (!data.session) return { checkEmail: parsed.data.email };
  redirect("/account");
}

/** Sends the confirmation link again. The answer never says whether the email has an account. */
export async function resendConfirmation(_prev, formData) {
  if (!isSupabaseConfigured()) return { error: true };
  if (!(await rateLimit("resend", 5, 60 * 60_000))) return { error: true };
  const parsed = Email.safeParse(formData.get("email"));
  if (!parsed.success) return { error: true };
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email: parsed.data, options: { emailRedirectTo: `${siteUrl()}/auth/callback` } });
  if (error) console.error("resendConfirmation", error.status, error.code);
  return error ? { error: true } : { sent: true };
}

const Profile = z.object({
  full_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).regex(/^[+\d\s-]*$/),
});

export async function updateProfile(_prev, formData) {
  const parsed = Profile.safeParse({ full_name: formData.get("full_name"), phone: formData.get("phone") || "" });
  if (!parsed.success) return { error: "invalid" };
  const supabase = await createClient();
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user) return { error: "invalid" };
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", u.user.id);
  if (error) return { error: "invalid" };
  revalidatePath("/account");
  return { saved: true };
}

const NewPassword = z.string().min(8).max(200);

/** Sends a password-reset email. Always answers "sent" so it never reveals which emails have accounts. */
export async function requestPasswordReset(_prev, formData) {
  if (!isSupabaseConfigured()) return { error: "error" };
  if (!(await rateLimit("reset", 5, 60 * 60_000))) return { error: "tooMany" };
  const parsed = Email.safeParse(formData.get("email"));
  if (!parsed.success) return { sent: true };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${siteUrl()}/auth/callback?next=/reset-password` });
  return { sent: true };
}

/** Saves a new password for the user signed in through the reset link. */
export async function setNewPassword(_prev, formData) {
  if (!(await rateLimit("newpass", 10, 10 * 60_000))) return { error: "tooMany" };
  const password = formData.get("password");
  if (password !== formData.get("confirm")) return { error: "mismatch" };
  const parsed = NewPassword.safeParse(password);
  if (!parsed.success) return { error: "error" };
  const supabase = await createClient();
  const { data: u } = await supabase.auth.getUser();
  if (!u?.user) return { error: "expired" };
  const { error } = await supabase.auth.updateUser({ password: parsed.data });
  if (error) return { error: "error" };
  // A new password also ends fingerprint login on every phone, in case someone else had the old one.
  if ((await roleOf(supabase, u.user.id)) === "admin") await saveKeys(u.user.id, {});
  redirect("/account");
}
