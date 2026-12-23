import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { getDriveStatus, getDriveUsage } from "@/lib/drive";
import { lockState } from "@/lib/admin-lock";
import LockSwitch from "@/components/admin/LockSwitch";
import SettingsForm from "@/components/admin/SettingsForm";

export const metadata = { title: "Settings" };

const DRIVE_MSG = {
  connected: ["Google Drive connected.", "text-leaf-700"],
  not_configured: ["Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to the server settings first (see SETUP.md).", "text-red-700"],
  bad_state: ["The Google sign-in expired. Please try again.", "text-red-700"],
  forbidden: ["Only admins can connect Google Drive.", "text-red-700"],
  error: ["Google did not finish the connection. Please try again.", "text-red-700"],
};

const gb = (b) => (Number(b) / 1024 ** 3).toFixed(2);

export default async function SettingsPage({ searchParams }) {
  const { user } = await requireAdmin();
  const lock = await lockState(user.id);
  const { drive } = await searchParams;
  const [settings, status] = await Promise.all([getSettings(), getDriveStatus().catch(() => ({ configured: false, connected: false }))]);
  const usage = status.connected ? await getDriveUsage().catch(() => null) : null;
  const msg = DRIVE_MSG[drive];

  return (
    <div className="grid max-w-4xl gap-6">
      <h1 className="text-3xl font-bold text-leaf-800">Settings</h1>

      <LockSwitch on={lock.on} />

      <section className="card grid gap-3 p-5">
        <h2 className="text-xl font-bold text-leaf-800">Google Drive storage</h2>
        {msg && <p className={`font-semibold ${msg[1]}`}>{msg[0]}</p>}
        {!status.configured ? (
          <p className="text-ink/70">Not set up yet. Add the Google keys to the server (see SETUP.md), then come back here.</p>
        ) : status.connected ? (
          <>
            <p className="text-ink/80">
              Connected{usage?.user?.emailAddress ? <> to <b>{usage.user.emailAddress}</b></> : null}. Uploads go to the folder
              <b> “Asaaz Website Media”</b>.
            </p>
            {usage?.storageQuota && (
              <div>
                <div className="h-3 overflow-hidden rounded-full bg-kraft-200">
                  <div
                    className="h-full bg-leaf-600"
                    style={{ width: `${Math.min(100, (Number(usage.storageQuota.usage) / Number(usage.storageQuota.limit || 1)) * 100)}%` }}
                  />
                </div>
                <p className="mt-1 text-sm text-ink/60">
                  {gb(usage.storageQuota.usage)} GB of {usage.storageQuota.limit ? `${gb(usage.storageQuota.limit)} GB` : "unlimited"} used. The site picks up extra space automatically
                  (e.g. 5 GB → 15 GB after phone verification).
                </p>
              </div>
            )}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a server route that leaves for Google */}
            <a href="/api/drive/connect" className="btn-ghost w-fit text-leaf-800">Reconnect / switch account</a>
          </>
        ) : (
          // eslint-disable-next-line @next/next/no-html-link-for-pages -- a server route that leaves for Google
          <a href="/api/drive/connect" className="btn-green w-fit">Connect Google Drive</a>
        )}
      </section>

      <section className="card p-5">
        <h2 className="mb-4 text-xl font-bold text-leaf-800">Shop details</h2>
        <SettingsForm settings={settings} driveConnected={status.connected} />
      </section>
    </div>
  );
}
