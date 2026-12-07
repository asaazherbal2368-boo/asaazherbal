"use client";
import { useSyncExternalStore } from "react";

const noop = () => () => {};
/** False during server render and the first client render, true after — avoids cart badge mismatches. */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}
