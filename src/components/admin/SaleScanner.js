"use client";
import { useState } from "react";
import QrScanner from "../QrScanner";
import { markSold } from "@/app/actions/admin";

const LABELS = { scan: "Start scanning", stop: "Stop camera", cameraError: "Could not open the camera. Type the code below instead." };

export default function SaleScanner() {
  const [log, setLog] = useState([]);
  const [code, setCode] = useState("");

  async function handle(value) {
    const res = await markSold(value);
    setLog((l) => [{ ...res, at: new Date().toLocaleTimeString(), raw: value }, ...l].slice(0, 30));
    return true; // keep the camera on for the next pack
  }

  return (
    <div className="grid gap-6">
      <div className="card p-5">
        <QrScanner labels={LABELS} onResult={handle} />
        <form
          className="mt-4 flex gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if (code) await handle(code);
            setCode("");
          }}
        >
          <input value={code} onChange={(e) => setCode(e.target.value)} className="input font-mono uppercase" placeholder="Or type the code" />
          <button className="btn-gold shrink-0">Mark sold</button>
        </form>
      </div>
      <ul className="grid gap-2">
        {log.map((r, i) => (
          <li key={i} className={`rounded-2xl p-4 font-semibold ${r.ok ? "bg-leaf-50 text-leaf-800" : "bg-red-50 text-red-800"}`}>
            {r.at} — {r.ok ? `✓ ${r.code} sold · ${r.product} · total sold: ${r.sold}` : `✗ ${r.code || r.raw}: ${r.reason === "invalid" ? "not a valid code" : "code not found"}`}
          </li>
        ))}
      </ul>
    </div>
  );
}
