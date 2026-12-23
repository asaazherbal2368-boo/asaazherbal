"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Camera QR scanner. Uses the built-in BarcodeDetector where available (fast on Android/Chrome)
 * and falls back to jsQR on other browsers (iPhone Safari).
 */
export default function QrScanner({ onResult, labels }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(0);
  const lastRef = useRef({ value: "", at: 0 });
  const [on, setOn] = useState(false);
  const [error, setError] = useState("");

  function stop() {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setOn(false);
  }

  async function start() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      streamRef.current = stream;
      const v = videoRef.current;
      v.srcObject = stream;
      await v.play();
      setOn(true);

      const detector = "BarcodeDetector" in window ? new window.BarcodeDetector({ formats: ["qr_code"] }) : null;
      // Only phones without a built-in reader download this one.
      const jsQR = detector ? null : (await import("jsqr")).default;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });

      const tick = async () => {
        if (!streamRef.current) return;
        if (v.readyState >= 2) {
          let value = null;
          try {
            if (detector) {
              const codes = await detector.detect(v);
              value = codes[0]?.rawValue ?? null;
            } else {
              const w = (canvas.width = Math.min(640, v.videoWidth));
              const h = (canvas.height = Math.round((v.videoHeight / v.videoWidth) * w));
              ctx.drawImage(v, 0, 0, w, h);
              const img = ctx.getImageData(0, 0, w, h);
              value = jsQR(img.data, w, h, { inversionAttempts: "dontInvert" })?.data ?? null;
            }
          } catch {
            /* keep scanning */
          }
          const now = Date.now();
          if (value && (value !== lastRef.current.value || now - lastRef.current.at > 3000)) {
            lastRef.current = { value, at: now };
            if (navigator.vibrate) navigator.vibrate(80);
            const keepGoing = await onResult(value);
            if (!keepGoing) {
              stop();
              return;
            }
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setError(labels.cameraError);
      stop();
    }
  }

  // Turn the camera off when leaving the page.
  useEffect(
    () => () => {
      cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  return (
    <div className="grid gap-3">
      <div className={`relative overflow-hidden rounded-lg bg-leaf-900 ${on ? "aspect-square sm:aspect-video" : "hidden"}`}>
        <video ref={videoRef} muted playsInline className="h-full w-full object-cover" />
        <div className="pointer-events-none absolute inset-[18%] rounded-lg border-4 border-gold-300/90 shadow-[0_0_0_9999px_rgba(0,0,0,.35)]" />
      </div>
      <canvas ref={canvasRef} className="hidden" />
      <button type="button" onClick={on ? stop : start} className={on ? "btn-ghost text-leaf-800" : "btn-green"}>
        {on ? labels.stop : labels.scan}
      </button>
      {error && <p className="text-sm font-semibold text-red-700" role="alert">{error}</p>}
    </div>
  );
}
