export function formatPrice(v) {
  if (v === null || v === undefined || v === "") return null;
  return `Rs ${Number(v).toLocaleString("en-PK")}`;
}
