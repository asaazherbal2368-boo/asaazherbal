"use client";
import Link from "next/link";
import { useActionState } from "react";
import { generateCodes } from "@/app/actions/admin";
import SubmitButton from "@/components/SubmitButton";

export default function GenerateCodesForm({ products }) {
  const [state, action] = useActionState(generateCodes, null);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-4 sm:items-end">
      <label className="grid gap-1 text-sm font-semibold sm:col-span-2">
        Product
        <select name="productId" className="input" required defaultValue="">
          <option value="" disabled>Choose…</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>{p.name?.en}</option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        How many packs
        <input name="quantity" type="number" min={1} max={1000} defaultValue={50} className="input" required />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Note (e.g. batch Nov 2026)
        <input name="note" maxLength={200} className="input" />
      </label>
      <SubmitButton className="btn-gold sm:col-span-4 sm:w-fit">Make unique QR codes</SubmitButton>
      {state?.error && <p className="text-sm font-semibold text-red-700 sm:col-span-4">{state.error}</p>}
      {state?.ok && (
        <p className="text-sm font-semibold text-leaf-700 sm:col-span-4">
          {state.count} codes made.{" "}
          <Link className="underline" href={`/admin/codes/print/${state.batchId}`} target="_blank">Open the print sheet</Link>
        </p>
      )}
    </form>
  );
}
