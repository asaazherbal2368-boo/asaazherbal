"use client";
import { useSignedIn } from "@/lib/signed-in";
import NavLink from "./NavLink";

export default function AccountLink({ labels }) {
  return useSignedIn() ? <NavLink href="/account">{labels.account}</NavLink> : <NavLink href="/login">{labels.login}</NavLink>;
}
