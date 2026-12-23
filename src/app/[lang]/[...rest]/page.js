import { notFound } from "next/navigation";

// Any address that does not exist: shows not-found.js in the visitor's language.
export default function UnknownPage() {
  notFound();
}
