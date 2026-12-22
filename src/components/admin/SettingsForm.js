"use client";
import Image from "next/image";
import { useActionState, useState } from "react";
import { saveSettings } from "@/app/actions/admin";
import MediaUploader from "./MediaUploader";
import SubmitButton from "@/components/SubmitButton";

export default function SettingsForm({ settings, driveConnected }) {
  const [state, action] = useActionState(saveSettings, null);
  const [logo, setLogo] = useState(settings.logo || "/brand/logo.png");
  const ml = (k, l) => (settings[k] && typeof settings[k] === "object" ? settings[k][l] || "" : "");

  return (
    <form action={action} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold">
          Phone numbers (one per line)
          <textarea name="phones" rows={3} className="input" defaultValue={(settings.phones || []).join("\n")} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          WhatsApp number (country code, digits only)
          <input name="whatsapp" className="input" defaultValue={settings.whatsapp} pattern="\d{8,15}" required />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-4 rounded-lg bg-kraft-100 p-4">
        <span className="rounded-md bg-white p-2">
          <Image src={logo} alt="Logo" width={150} height={50} unoptimized className="h-12 w-auto" />
        </span>
        <input type="hidden" name="logo" value={logo} />
        {driveConnected ? (
          <MediaUploader accept="image/png,image/webp,image/jpeg" label="Upload new logo" onUploaded={setLogo} />
        ) : (
          <p className="text-sm text-ink/60">Connect Google Drive below to upload the real logo.</p>
        )}
        {logo !== "/brand/logo.png" && (
          <button type="button" className="text-sm font-semibold text-red-700" onClick={() => setLogo("/brand/logo.png")}>Use the default logo</button>
        )}
      </div>
      <fieldset className="grid gap-3">
        <legend className="mb-2 font-bold text-leaf-800">Home page headline (leave empty for the default)</legend>
        {[["en", "English", "ltr"], ["ur", "اردو", "rtl"], ["ar", "العربية", "rtl"]].map(([l, label, dir]) => (
          <div key={l} className="grid gap-2 sm:grid-cols-2">
            <input name={`heroTitle_${l}`} dir={dir} className="input" placeholder={`Title (${label})`} defaultValue={ml("heroTitle", l)} maxLength={200} />
            <input name={`heroSubtitle_${l}`} dir={dir} className="input" placeholder={`Subtitle (${label})`} defaultValue={ml("heroSubtitle", l)} maxLength={400} />
          </div>
        ))}
      </fieldset>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-2 font-bold text-leaf-800">Contact page</legend>
        <label className="grid gap-1 text-sm font-semibold">
          Email
          <input name="email" type="email" className="input" defaultValue={settings.email || ""} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Instagram username
          <input name="instagram" className="input" defaultValue={settings.instagram || ""} placeholder="asaazherbal" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Address of the center
          <input name="address" className="input" defaultValue={settings.address || ""} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Google Maps search (shows the map; e.g. “Asaaz Herbal, Lahore”)
          <input name="mapQuery" className="input" defaultValue={settings.mapQuery || ""} />
        </label>
      </fieldset>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-2 font-bold text-leaf-800">Delivery fees (Rs) — pick-up is always free</legend>
        <label className="grid gap-1 text-sm font-semibold">
          Delivery in our city
          <input name="fee_local" type="number" min="0" className="input" defaultValue={settings.delivery?.local ?? 200} required />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Other cities (courier)
          <input name="fee_other" type="number" min="0" className="input" defaultValue={settings.delivery?.other ?? 300} required />
        </label>
      </fieldset>
      <fieldset className="grid gap-3">
        <legend className="mb-1 font-bold text-leaf-800">Advance payment accounts</legend>
        <p className="text-sm text-ink/60">Customers see these at checkout. Advance payment is offered only when at least one account number is filled in.</p>
        <div className="grid gap-3 sm:grid-cols-4">
          <input name="bank_name" className="input" placeholder="Bank name" defaultValue={settings.payments?.bank?.name || ""} />
          <input name="bank_title" className="input" placeholder="Account title" defaultValue={settings.payments?.bank?.title || ""} />
          <input name="bank_number" className="input" placeholder="Account number" defaultValue={settings.payments?.bank?.number || ""} dir="ltr" />
          <input name="bank_iban" className="input" placeholder="IBAN" defaultValue={settings.payments?.bank?.iban || ""} dir="ltr" />
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          <input name="jc_title" className="input" placeholder="JazzCash account title" defaultValue={settings.payments?.jazzcash?.title || ""} />
          <input name="jc_number" className="input" placeholder="JazzCash number" defaultValue={settings.payments?.jazzcash?.number || ""} dir="ltr" />
          <input name="ep_title" className="input" placeholder="Easypaisa account title" defaultValue={settings.payments?.easypaisa?.title || ""} />
          <input name="ep_number" className="input" placeholder="Easypaisa number" defaultValue={settings.payments?.easypaisa?.number || ""} dir="ltr" />
        </div>
      </fieldset>
      {state?.error && <p className="text-sm font-semibold text-red-700">{state.error}</p>}
      {state?.saved && <p className="text-sm font-semibold text-leaf-700">Saved.</p>}
      <SubmitButton className="btn-gold w-fit">Save settings</SubmitButton>
    </form>
  );
}
