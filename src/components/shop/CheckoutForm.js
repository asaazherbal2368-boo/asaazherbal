"use client";
import Image from "next/image";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useMemo, useState } from "react";
import Icon from "../Icon";
import CartLines from "./CartLines";
import { syncCart } from "./CartDrawer";
import { cartSubtotal, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { fill } from "@/lib/tr";
import { placeOrder } from "@/app/actions/orders";
import { useHydrated } from "./useHydrated";
import { shrink } from "@/lib/shrink-image";
import { fetchViewer, useSignedIn } from "@/lib/signed-in";
import SubmitButton from "@/components/SubmitButton";

const MAX = 4 * 1024 * 1024;

function CopyButton({ value, t }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="rounded-full bg-leaf-600 px-3 py-1 text-xs font-bold text-white"
      onClick={() => navigator.clipboard?.writeText(value).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); })}
    >
      {done ? t.copied : t.copy}
    </button>
  );
}

/** Small sign of the bank or wallet; its name is always written beside it. */
function PayLogo({ name, className = "h-10 w-10" }) {
  return <Image src={`/brand/pay/${name}.webp`} alt="" width={80} height={80} className={`shrink-0 rounded-md border border-kraft-200 bg-white object-contain ${className}`} />;
}

function Account({ title, rows, t, logo }) {
  const shown = rows.filter((r) => r.value);
  if (!shown.length) return null;
  return (
    <div className="rounded-lg border border-kraft-200 bg-white p-4">
      <p className="flex items-center gap-3 font-bold text-leaf-800">{logo && <PayLogo name={logo} />} {title}</p>
      <dl className="mt-2 grid gap-1 text-sm">
        {shown.map((r) => (
          <div key={r.label} className="flex flex-wrap items-center justify-between gap-2">
            <dt className="text-ink/60">{r.label}</dt>
            <dd className="flex items-center gap-2 font-semibold" dir="ltr">
              {r.value} {r.copy && <CopyButton value={r.value} t={t} />}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function hasTransferAccounts(p) {
  return Boolean(p?.bank?.number || p?.bank?.iban || p?.jazzcash?.number || p?.easypaisa?.number);
}

export default function CheckoutForm({ t, locale, settings }) {
  const tc = t.checkout;
  const hydrated = useHydrated();
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const [state, action, pending] = useActionState(placeOrder, null);
  const signedIn = useSignedIn();
  const [buyer, setBuyer] = useState(null);
  const [zone, setZone] = useState("other");
  const [method, setMethod] = useState("cod");
  const [preview, setPreview] = useState(null);
  const [shrinking, setShrinking] = useState(false);
  const [fileError, setFileError] = useState("");

  const fees = { pickup: 0, local: Number(settings.delivery?.local ?? 200), other: Number(settings.delivery?.other ?? 300) };
  const subtotal = cartSubtotal(items);
  const total = subtotal + fees[zone];
  // Only for Askari Bank, so another bank typed in Admin → Settings never gets the wrong sign.
  const bankLogo = /askari/i.test(settings.payments?.bank?.name || "") ? "askari" : undefined;
  const canTransfer = hasTransferAccounts(settings.payments);
  const payload = useMemo(() => JSON.stringify(items.map((i) => ({ product_id: i.productId, option: i.option, quantity: i.quantity }))), [items]);

  // After the server answers: clear the cart on success, re-check it if an item became unavailable.
  useEffect(() => {
    if (state?.ok) {
      clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (state?.error === "unavailable") {
      syncCart();
    }
  }, [state, clear]);

  // Logged-in buyers get their name and phone filled in (never over something already typed).
  useEffect(() => {
    if (signedIn) fetchViewer().then(setBuyer);
  }, [signedIn]);

  // Sent by hand, because React empties a form after its action: a refused order must keep what was typed.
  function onSubmit(e) {
    e.preventDefault();
    if (pending) return;
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  }

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  async function onFile(e) {
    const input = e.target;
    let f = input.files?.[0];
    setFileError("");
    setPreview(null);
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setFileError(tc.receiptType);
      input.value = "";
      return;
    }
    // The server accepts about 4 MB per order, so large photos are made smaller here first.
    if (f.size > 1024 * 1024) {
      setShrinking(true);
      try {
        f = new File([await shrink(f)], "receipt.jpg", { type: "image/jpeg" });
        const box = new DataTransfer();
        box.items.add(f);
        input.files = box.files;
      } catch {
        // Keep the original file; the size check below still applies.
      } finally {
        setShrinking(false);
      }
    }
    if (f.size > MAX) {
      setFileError(tc.receiptTooBig);
      input.value = "";
      return;
    }
    setPreview(URL.createObjectURL(f));
  }

  const success = state?.ok ? state : null;
  if (success) {
    const wa = `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(fill(tc.waOrder, { id: success.id }))}`;
    return (
      <div className="card mx-auto max-w-xl p-8 text-center" role="status">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-leaf-600 text-white"><Icon name="check" className="h-8 w-8" /></span>
        <h2 className="mt-4 text-2xl font-bold text-leaf-800">{tc.successTitle}</h2>
        <p className="mt-4 text-lg">
          {tc.orderNo}: <strong dir="ltr">#{success.id}</strong>
        </p>
        <p className="text-lg">
          {tc.total}: <strong dir="ltr">{formatPrice(success.total)}</strong>
        </p>
        <p className="mt-4 text-ink/75">{success.payment_method === "transfer" ? tc.nextTransfer : tc.nextCod}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-green"><Icon name="whatsapp" className="h-5 w-5" /> {tc.notify}</a>
          <Link href="/products" className="btn-ghost text-leaf-800">{t.cart.continue}</Link>
        </div>
      </div>
    );
  }

  if (!hydrated) return <div className="card h-64 animate-pulse" />;
  if (!items.length) {
    return (
      <div className="card p-8 text-center">
        <p className="text-ink/70">{t.cart.empty}</p>
        <Link href="/products" className="btn-gold mt-4 inline-flex">{t.cart.continue}</Link>
      </div>
    );
  }

  const p = settings.payments || {};
  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <input type="hidden" name="items" value={payload} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="grid gap-6">
        <fieldset className="card grid gap-3 p-6 sm:grid-cols-2">
          <legend className="sr-only">{tc.details}</legend>
          <h2 className="text-xl font-bold text-leaf-800 sm:col-span-2">{tc.details}</h2>
          <label className="grid gap-1 text-sm font-semibold">
            {tc.name} *
            <input className="input" name="name" required minLength={2} maxLength={120} defaultValue={buyer?.name || ""} autoComplete="name" />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            {tc.phone} *
            <input className="input" name="phone" required inputMode="tel" pattern="[+\d][\d\s\-]{6,29}" defaultValue={buyer?.phone || ""} autoComplete="tel" dir="ltr" placeholder="03xx-xxxxxxx" />
          </label>
        </fieldset>

        <fieldset className="card grid gap-3 p-6">
          <legend className="sr-only">{tc.zone}</legend>
          <h2 className="text-xl font-bold text-leaf-800">{tc.zone} *</h2>
          {["pickup", "local", "other"].map((z) => (
            <label key={z} className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-4 ${zone === z ? "border-gold-500 bg-gold-50" : "border-kraft-200 bg-white"}`}>
              <span className="flex items-center gap-3">
                <input type="radio" name="zone" value={z} checked={zone === z} onChange={() => setZone(z)} className="h-5 w-5 accent-leaf-600" />
                <span className="font-semibold">{tc.zones[z]}</span>
              </span>
              <span className="font-bold text-gold-700" dir="ltr">{fees[z] ? formatPrice(fees[z]) : tc.free}</span>
            </label>
          ))}
          {zone !== "pickup" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm font-semibold sm:col-span-2">
                {tc.address} *
                <textarea className="input min-h-20" name="address" required minLength={5} maxLength={400} autoComplete="street-address" />
              </label>
              <label className="grid gap-1 text-sm font-semibold">
                {tc.city} *
                <input className="input" name="city" required minLength={2} maxLength={80} autoComplete="address-level2" />
              </label>
            </div>
          )}
          <label className="grid gap-1 text-sm font-semibold">
            {tc.notes}
            <input className="input" name="notes" maxLength={500} />
          </label>
        </fieldset>

        <fieldset className="card grid gap-3 p-6">
          <legend className="sr-only">{tc.payment}</legend>
          <h2 className="text-xl font-bold text-leaf-800">{tc.payment} *</h2>
          <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${method === "cod" ? "border-gold-500 bg-gold-50" : "border-kraft-200 bg-white"}`}>
            <input type="radio" name="payment_method" value="cod" checked={method === "cod"} onChange={() => setMethod("cod")} className="mt-1 h-5 w-5 accent-leaf-600" />
            <span>
              <span className="block font-semibold">{tc.cod}</span>
              <span className="text-sm text-ink/65">{tc.codHint}</span>
            </span>
          </label>
          {canTransfer && (
            <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${method === "transfer" ? "border-gold-500 bg-gold-50" : "border-kraft-200 bg-white"}`}>
              <input type="radio" name="payment_method" value="transfer" checked={method === "transfer"} onChange={() => setMethod("transfer")} className="mt-1 h-5 w-5 accent-leaf-600" />
              <span>
                <span className="block font-semibold">{tc.transfer}</span>
                <span className="text-sm text-ink/65">{tc.transferHint}</span>
                <span className="mt-2 flex gap-2">
                  {p.easypaisa?.number && <PayLogo name="easypaisa" className="h-8 w-8" />}
                  {p.jazzcash?.number && <PayLogo name="jazzcash" className="h-8 w-8" />}
                  {bankLogo && <PayLogo name={bankLogo} className="h-8 w-8" />}
                </span>
              </span>
            </label>
          )}
          {method === "transfer" && canTransfer && (
            <div className="grid gap-3">
              <p className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-leaf-900 p-4 text-white">
                <span>{tc.amountToSend}</span>
                <span className="flex items-center gap-2 text-xl font-bold text-gold-300" dir="ltr">
                  {formatPrice(total)} <CopyButton value={String(total)} t={tc} />
                </span>
              </p>
              <Account logo="easypaisa" title={tc.easypaisa} t={tc} rows={[{ label: tc.accountTitle, value: p.easypaisa?.title }, { label: tc.accountNumber, value: p.easypaisa?.number, copy: true }]} />
              <Account logo="jazzcash" title={tc.jazzcash} t={tc} rows={[{ label: tc.accountTitle, value: p.jazzcash?.title }, { label: tc.accountNumber, value: p.jazzcash?.number, copy: true }]} />
              <Account
                logo={bankLogo}
                title={p.bank?.name ? `${tc.bank}: ${p.bank.name}` : tc.bank}
                t={tc}
                rows={[
                  { label: tc.accountTitle, value: p.bank?.title },
                  { label: tc.accountNumber, value: p.bank?.number, copy: true },
                  { label: tc.iban, value: p.bank?.iban, copy: true },
                ]}
              />
              <label className="grid gap-1 text-sm font-semibold">
                {tc.receipt} *
                <input type="file" name="receipt" accept="image/jpeg,image/png,image/webp" required onChange={onFile} className="input file:me-3 file:rounded-full file:border-0 file:bg-gold-400 file:px-4 file:py-1 file:font-bold" />
                <span className="font-normal text-ink/60">{tc.receiptHint}</span>
              </label>
              {fileError && <p className="text-sm font-semibold text-red-700" role="alert">{fileError}</p>}
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
              {preview && <img src={preview} alt="" className="max-h-72 w-auto rounded-lg border border-kraft-200 object-contain" />}
            </div>
          )}
        </fieldset>
      </div>

      <aside className="card h-fit p-6 lg:sticky lg:top-28">
        <h2 className="text-xl font-bold text-leaf-800">{tc.summary}</h2>
        <CartLines t={t.cart} locale={locale} compact />
        <dl className="mt-3 grid gap-1 border-t border-kraft-200 pt-3">
          <div className="flex justify-between"><dt>{t.cart.subtotal}</dt><dd dir="ltr">{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>{tc.shipping}</dt><dd dir="ltr">{fees[zone] ? formatPrice(fees[zone]) : tc.free}</dd></div>
          <div className="flex justify-between text-xl font-bold text-leaf-800"><dt>{tc.total}</dt><dd dir="ltr">{formatPrice(total)}</dd></div>
        </dl>
        {state?.error && <p className="mt-3 rounded-md bg-red-50 p-3 text-sm font-semibold text-red-700" role="alert">{tc.errors[state.error] || tc.errors.server}</p>}
        <SubmitButton loading={shrinking || pending} disabled={Boolean(fileError)} className="btn-gold mt-4 w-full justify-center text-lg">{tc.place}</SubmitButton>
      </aside>
    </form>
  );
}
