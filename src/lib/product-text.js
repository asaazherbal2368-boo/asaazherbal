// Turns the plain text typed in Admin → Products into lists for the home page.
// Expected form, one group per line: "Capsule: first, second, third."

const lines = (text) => String(text || "").split("\n").map((l) => l.trim()).filter(Boolean);

function splitLabel(line) {
  const m = line.match(/^([^:：.۔]{2,30})[:：]\s*(.+)$/);
  return m ? { label: m[1].trim(), body: m[2] } : { label: "", body: line };
}

export function splitIngredients(text) {
  return lines(text).map((l) => {
    const { label, body } = splitLabel(l);
    return { label, items: body.replace(/[.۔]\s*$/, "").split(/[,،]/).map((s) => s.trim()).filter(Boolean) };
  });
}

export function splitUsage(text) {
  return lines(text).map((l) => {
    const { label, body } = splitLabel(l);
    return { label, steps: body.split(/(?<=[.۔])\s+/).map((s) => s.trim()).filter(Boolean) };
  });
}
