import Link from "next/link";

export default function PanelNotFound() {
  return (
    <main className="grid flex-1 place-items-center p-10 text-center">
      <div>
        <h1 className="text-2xl font-bold text-leaf-800">Not found</h1>
        <p className="mt-2 text-ink/70">It may have been deleted.</p>
        <Link href="/admin" className="btn-green mt-6">Dashboard</Link>
      </div>
    </main>
  );
}
