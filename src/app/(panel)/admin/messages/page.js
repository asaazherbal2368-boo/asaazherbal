import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { deleteMessage } from "@/app/actions/admin";
import ConfirmButton from "@/components/admin/ConfirmButton";

export const metadata = { title: "Messages" };

function wa(phone) {
  let d = String(phone).replace(/\D/g, "");
  if (d.startsWith("0")) d = `92${d.slice(1)}`;
  return `https://wa.me/${d}`;
}

export default async function MessagesPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: messages } = await supabase.from("messages").select("*").order("created_at", { ascending: false }).limit(300);

  return (
    <div className="grid gap-6">
      <h1 className="text-3xl font-bold text-leaf-800">Messages <span className="text-lg text-ink/50">({messages?.length || 0})</span></h1>
      <div className="grid gap-3">
        {!messages?.length && <p className="text-ink/60">No messages.</p>}
        {(messages || []).map((m) => (
          <div key={m.id} className="card grid gap-3 p-4">
            <p className="flex flex-wrap items-center gap-3">
              <b>{m.name}</b>
              <span className="text-xs text-ink/50">{new Date(m.created_at).toLocaleString("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" })}</span>
            </p>
            <p className="whitespace-pre-line text-ink/85">{m.message}</p>
            <div className="flex flex-wrap gap-2 text-sm">
              {m.phone && <a href={`tel:${m.phone}`} className="btn-ghost px-4 py-2 text-leaf-800">Call {m.phone}</a>}
              {m.phone && <a href={wa(m.phone)} target="_blank" rel="noopener noreferrer" className="btn-green px-4 py-2">WhatsApp</a>}
              {m.email && <a href={`mailto:${m.email}?subject=${encodeURIComponent("Asaaz Herbal")}`} className="btn-ghost px-4 py-2 text-leaf-800">Email {m.email}</a>}
              <form action={deleteMessage} className="ms-auto">
                <input type="hidden" name="id" value={m.id} />
                <ConfirmButton message="Delete this message?" className="rounded-full border border-red-300 px-4 py-2 font-semibold text-red-700 hover:bg-red-50">Delete</ConfirmButton>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
