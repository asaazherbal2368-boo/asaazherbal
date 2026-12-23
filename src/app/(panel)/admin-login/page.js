import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { deviceId } from "@/lib/admin-lock";
import UnlockPanel from "@/components/admin/UnlockPanel";
import AdminLoginForm from "@/components/admin/AdminLoginForm";

// Not linked anywhere on the site: open it by typing /admin in the address bar.
export const metadata = { title: "Admin login" };

export default async function AdminLoginPage({ searchParams }) {
  const { next } = await searchParams;
  const { profile } = await getSession();
  const safe = typeof next === "string" && /^\/admin(\/[\w/-]*)?$/.test(next) ? next : "/admin";
  if (profile?.role === "admin") redirect(safe);
  const finger = Boolean(await deviceId()); // the lock was turned on in this browser
  return (
    <main className="grid min-h-screen place-items-center bg-leaf-900 px-4 py-12">
      <div className="w-full max-w-md">
        <Image src="/brand/logo.png" alt="Asaaz Herbal" width={200} height={91} className="mx-auto h-20 w-auto" />
        <div className="card mt-8 p-8">
          <h1 className="mb-6 text-center text-2xl font-bold text-leaf-800">Admin login</h1>
          {finger && (
            <>
              <UnlockPanel login next={safe} />
              <p className="my-6 flex items-center gap-3 text-sm text-ink/60 before:h-px before:flex-1 before:bg-kraft-200 after:h-px after:flex-1 after:bg-kraft-200">or use your password</p>
            </>
          )}
          <AdminLoginForm next={safe} />
        </div>
      </div>
    </main>
  );
}
