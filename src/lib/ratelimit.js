import "server-only";
import { headers } from "next/headers";

// Simple in-memory sliding window. Good for one server; on Vercel each instance has its own window,
// which still blocks bursts. Swap for Upstash/Redis if traffic grows.
const buckets = new Map();

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
}

export async function rateLimit(key, limit, windowMs) {
  const ip = await clientIp();
  const id = `${key}:${ip}`;
  const now = Date.now();
  const list = (buckets.get(id) || []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    buckets.set(id, list);
    return false;
  }
  list.push(now);
  buckets.set(id, list);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  }
  return true;
}
