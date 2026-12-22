// Decorative nature layer. Plain SVG + CSS (globals.css), so it adds no JavaScript.
// It stands still for visitors who turned animations off on their device.

const LEAF = "M0 0C10-16 34-22 58-4C38 14 14 16 0 0Z";

function Branch({ leaves = 11 }) {
  return (
    <g>
      <path d="M0 0C90 30 210 60 330 170" stroke="currentColor" strokeWidth="5" fill="none" />
      {Array.from({ length: leaves }, (_, i) => {
        const p = (i + 1) / leaves;
        const x = Math.round(330 * p);
        const y = Math.round(18 * p + 152 * p * p);
        const side = i % 2 ? 1 : -1;
        return <path key={i} d={LEAF} fill="currentColor" transform={`translate(${x} ${y}) rotate(${22 + side * 48}) scale(${(1.9 - p * 0.7).toFixed(2)})`} />;
      })}
    </g>
  );
}

/** Shadows of branches moving on the wall, as if there is a tree by the window. */
export function LeafShadows() {
  return (
    <div className="leaf-shadows" aria-hidden="true">
      <svg viewBox="0 0 520 380" className="shadow-a"><g transform="translate(20 20)"><Branch /></g><g transform="translate(150 -30) rotate(14)"><Branch leaves={9} /></g></svg>
      <svg viewBox="0 0 520 380" className="shadow-b"><g transform="translate(0 10) rotate(-6)"><Branch leaves={12} /></g></svg>
    </div>
  );
}

// left %, size px, fall seconds, delay seconds, sideways drift px
const FALLING = [
  [6, 26, 17, -3, 90],
  [21, 18, 22, -14, 60],
  [38, 30, 19, -9, -80],
  [55, 16, 25, -20, 70],
  [68, 24, 18, -6, -60],
  [83, 20, 23, -12, 50],
  [94, 28, 20, -17, -110],
];

export function FallingLeaves() {
  return (
    <div className="falling-leaves" aria-hidden="true">
      {FALLING.map(([left, size, dur, delay, drift], i) => (
        <span key={i} style={{ left: `${left}%`, width: size, "--dur": `${dur}s`, "--delay": `${delay}s`, "--drift": `${drift}px` }}>
          <svg viewBox="-2 -22 64 40">
            <path d={LEAF} fill={i % 3 === 0 ? "#8a9a3a" : i % 3 === 1 ? "#4f7a35" : "#b08a2c"} />
            <path d="M0 0C18-5 38-6 58-4" stroke="#fff" strokeOpacity=".3" strokeWidth="1.2" fill="none" />
          </svg>
        </span>
      ))}
    </div>
  );
}

const VINE_LEAVES = [[31, 60, 1], [29, 120, -1], [42, 185, 1], [38, 250, -1], [22, 315, 1], [22, 380, -1], [36, 445, 1], [42, 510, -1], [30, 570, 1]];

/** A vine that grows as the visitor scrolls past it. */
export function GrowingVine({ className = "" }) {
  return (
    <svg viewBox="-20 0 110 620" className={`vine ${className}`} fill="none" aria-hidden="true">
      <path className="vine-stem" pathLength="1" d="M30 0C30 90 26 110 34 160S48 230 34 270S10 340 24 400S52 480 40 530S28 590 30 620" stroke="var(--color-leaf-600)" strokeWidth="2.5" strokeLinecap="round" />
      {VINE_LEAVES.map(([x, y, side], i) => (
        <g key={y} transform={`translate(${x} ${y}) scale(${side * 0.72} .72) rotate(-24)`}>
          <g className="vine-leaf" style={{ "--i": i }}>
            <path d={LEAF} fill={i % 2 ? "var(--color-leaf-600)" : "var(--color-leaf-500)"} />
            <path d="M0 0C18-5 38-6 58-4" stroke="#fff" strokeOpacity=".35" strokeWidth="1.4" />
          </g>
        </g>
      ))}
    </svg>
  );
}
