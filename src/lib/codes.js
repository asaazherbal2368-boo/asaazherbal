// Unique pack codes: 10 characters, no look-alike letters (no 0/O, 1/I/L).
export const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const CODE_RE = /^[A-Z0-9]{10,16}$/;

/** Accepts a raw code or a scanned URL like https://site/verify/AZ7K2M9Q4T and returns the code. */
export function extractCode(raw) {
  if (!raw) return null;
  let s = String(raw).trim();
  const m = s.match(/\/verify\/([A-Za-z0-9]{10,16})(?:[/?#]|$)/);
  if (m) s = m[1];
  s = s.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return CODE_RE.test(s) ? s : null;
}
