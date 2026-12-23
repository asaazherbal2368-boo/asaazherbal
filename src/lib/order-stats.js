// How the admin totals are counted. One place, so every screen shows the same numbers.
const PAGE = 1000; // the database returns at most this many rows per question

/** All rows of a query, also beyond 1000. `query` must return a fresh, sorted query each time. */
export async function allRows(query) {
  const rows = [];
  for (;;) {
    const { data, error } = await query().range(rows.length, rows.length + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}

/** Has the money for this order arrived? Cash: when delivered. Online: when the receipt is approved. */
export function isPaid(o) {
  if (o.status === "cancelled") return false;
  return o.payment_method === "transfer" ? o.payment_status === "verified" : o.status === "delivered";
}

/** Money still to come: open orders not paid yet. A rejected receipt is not expected money. */
function isDue(o) {
  return o.status !== "cancelled" && !isPaid(o) && o.payment_status !== "rejected";
}

const monthOf = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit" });
const sum = (list) => list.reduce((n, o) => n + Number(o.total || 0), 0);

export function orderStats(orders, now = new Date()) {
  const status = { new: 0, confirmed: 0, shipped: 0, delivered: 0, cancelled: 0 };
  const units = {}; // product id → { ordered, delivered }
  for (const o of orders) {
    status[o.status] += 1;
    if (o.status === "cancelled") continue;
    const items = Array.isArray(o.items) && o.items.length ? o.items : [{ product_id: o.product_id, quantity: o.quantity }];
    for (const i of items) {
      if (!i.product_id) continue;
      const u = (units[i.product_id] ??= { ordered: 0, delivered: 0 });
      u.ordered += Number(i.quantity || 0);
      if (o.status === "delivered") u.delivered += Number(i.quantity || 0);
    }
  }
  const paid = orders.filter(isPaid);
  return {
    total: orders.length,
    status,
    receipts: orders.filter((o) => o.payment_status === "awaiting_verification" && o.status !== "cancelled").length,
    revenue: sum(paid),
    revenueMonth: sum(paid.filter((o) => monthOf(o.created_at) === monthOf(now))),
    due: sum(orders.filter(isDue)),
    units,
  };
}

export const orderStatRows = (supabase) =>
  allRows(() => supabase.from("orders").select("id, status, payment_method, payment_status, total, quantity, product_id, items, created_at").order("created_at", { ascending: false }).order("id"));
