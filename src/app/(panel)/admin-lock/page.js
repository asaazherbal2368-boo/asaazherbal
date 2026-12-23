import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { lockState } from "@/lib/admin-lock";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import UnlockPanel from "@/components/admin/UnlockPanel";

export const metadata = { title: "Admin locked" };

export default async function AdminLockPage({ searchParams }) {
  const { next } = await searchParams;
  const safe = typeof next === "string" && /^\/admin(\/[\w/-]*)?$/.test(next) ? next : "/admin";
  const { user, profile } = await getSession();
  if (profile?.role !== "admin") redirect("/admin-login");
  if ((await lockState(user.id)).open) redirect(safe);
  return (
    <main className="grid min-h-screen place-items-center bg-leaf-900 px-4 py-12">
      <div className="w-full max-w-md">
        <Image src="/brand/logo.png" alt="Asaaz Herbal" width={200} height={91} className="mx-auto h-20 w-auto" />
        <div className="card mt-8 p-8">
          <h1 className="mb-4 text-center text-2xl font-bold text-leaf-800">Admin locked</h1>
          <UnlockPanel next={safe} />
          <details className="mt-6">
            <summary className="cursor-pointer text-center text-sm font-semibold text-leaf-700 underline">Use password instead</summary>
            <div className="mt-5"><AdminLoginForm next={safe} /></div>
          </details>
        </div>
      </div>
    </main>
  );
}
