"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import QrScanner from "./QrScanner";
import Icon from "./Icon";
import { verifyCode } from "@/app/actions/verify";
import { extractCode } from "@/lib/codes";
import { formatPrice } from "@/lib/format";
import { fill } from "@/lib/tr";
import SubmitButton from "@/components/SubmitButton";

export default function VerifyPanel({ locale, labels, initialCode = "", initialResult = null }) {
  const [code, setCode] = useState(initialCode);
  const [result, setResult] = useState(initialResult);
  const [pending, start] = useTransition();

  function check(raw) {
    const c = extractCode(raw);
    if (!c) {
      setResult({ ok: false, reason: "invalid" });
      return;
    }
    setCode(c);
    start(async () => setResult(await verifyCode(c)));
  }

  const name = result?.product?.name ? result.product.name[locale] || result.product.name.en : "";
  const repeated = result?.ok && result.verify_count > 1;

  return (
    <div className="grid gap-6">
      <QrScanner
        labels={labels}
        onResult={async (value) => {
          check(value);
          return false;
        }}
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          check(code);
        }}
        className="flex gap-2"
      >
        <input
          className="input font-mono uppercase tracking-widest"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={labels.placeholder}
          maxLength={20}
          dir="ltr"
          aria-label={labels.placeholder}
        />
        <SubmitButton className="btn-gold shrink-0" loading={pending}>{labels.check}</SubmitButton>
      </form>

      {!pending && result && (
        <div
          role="status"
          className={`rounded-lg border-2 p-6 ${
            result.ok ? (repeated ? "border-gold-500 bg-gold-50" : "border-leaf-500 bg-leaf-50") : "border-red-300 bg-red-50"
          }`}
        >
          {result.ok ? (
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-start">
              {result.product?.image && (
                <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg bg-white">
                  <Image src={result.product.image} alt={name} fill sizes="112px" unoptimized={result.product.image.endsWith(".svg")} className="object-contain p-2" />
                </div>
              )}
              <div>
                <p className={`flex items-center justify-center gap-2 text-xl font-bold sm:justify-start ${repeated ? "text-gold-800" : "text-leaf-700"}`}>
                  <Icon name={repeated ? "alert" : "check"} /> {labels.genuine}
                </p>
                <p className="mt-1 text-lg font-bold text-ink">{name}</p>
                {result.product?.price != null && <p className="mt-1 text-xl font-bold text-leaf-800" dir="ltr">{formatPrice(result.product.price)}</p>}
                <p className="mt-2 text-ink/80">{repeated ? fill(labels.repeated, { n: result.verify_count }) : labels.firstTime}</p>
                <p className="mt-2 font-mono text-sm text-ink/50" dir="ltr">{result.code}</p>
                {result.product?.slug && (
                  <Link href={`/products/${result.product.slug}`} className="mt-3 inline-block font-semibold text-leaf-700 underline">
                    →
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <p className="flex items-center gap-2 font-bold text-red-800">
              <Icon name="alert" /> {result.reason === "invalid" ? labels.invalid : labels.notFound}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
