"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LinkPending } from "./SubmitButton";

export default function NavLink({ href, children }) {
  const path = usePathname();
  const active = href === "/" ? path === "/" : path.startsWith(href);
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className="nav-link">
      {children}
      <LinkPending />
    </Link>
  );
}
