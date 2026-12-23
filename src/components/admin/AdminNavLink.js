"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LinkPending } from "@/components/SubmitButton";

export default function AdminNavLink({ href, children }) {
  const path = usePathname();
  const active = href === "/admin" ? path === href : path.startsWith(href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative flex items-center gap-3 whitespace-nowrap rounded-md px-3 py-2.5 font-medium hover:bg-white/10 hover:text-gold-300 ${active ? "bg-white/10 text-gold-300" : "text-white/85"}`}
    >
      {children}
      <LinkPending />
    </Link>
  );
}
