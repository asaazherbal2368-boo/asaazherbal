"use client";
import { useEffect } from "react";

/** Opens the print dialog as soon as the slip (and its logo) has loaded. */
export default function AutoPrint() {
  useEffect(() => {
    const go = () => setTimeout(() => window.print(), 300);
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, []);
  return null;
}
