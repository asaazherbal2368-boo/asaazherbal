"use client";
import Link from "next/link";
import { useState } from "react";
import { useSignedIn } from "@/lib/signed-in";
import { LinkPending } from "./SubmitButton";

export default function MobileMenu({ links, account }) {
  const signedIn = useSignedIn();
  const all = [...links, signedIn ? { href: "/account", label: account.account } : { href: "/login", label: account.login }];
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="grid h-11 w-11 place-items-center rounded-md text-white hover:bg-white/10"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <nav className="absolute inset-x-0 top-full z-40 border-t border-white/10 bg-leaf-900 px-4 pb-6 pt-2 shadow-xl">
          <ul className="grid gap-1">
            {all.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="relative block border-b border-white/10 px-1 py-3.5 text-lg text-white hover:text-gold-300"
                >
                  {l.label}
                  <LinkPending />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
