const PATHS = {
  fat: "M7 6h10M7 12h10M7 18h10",
  scale: "M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16zM12 12l3-4",
  flame: "M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7c2 1 3 3 3 5",
  bolt: "M13 2L4 14h7l-1 8l9-12h-7z",
  gut: "M8 4v4a4 4 0 0 0 8 0M16 8v4a4 4 0 0 1-8 0v4a4 4 0 0 0 8 0",
  fit: "M12 4a2 2 0 1 0 0 .01M8 21l2-7l-3-3l5-2l5 2l-3 3l2 7",
  leaf: "M5 19c0-9 6-14 14-14c0 8-5 14-14 14zM5 19l8-8",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9c-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5L16 9.5",
  heart: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10zM8 11h2l1-2l2 4l1-2h2",
  star: "M12 3l2.7 5.6l6.1.9l-4.4 4.3l1 6.1L12 17l-5.4 2.9l1-6.1L3.2 9.5l6.1-.9z",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z",
  phone: "M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  whatsapp: "M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9c0 3 3 6 6 6l1-1.5l-2-1l-1 1c-1-.5-2-1.5-2.5-2.5l1-1l-1-2z",
  mail: "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3.5 6.5L12 13l8.5-6.5",
  check: "M5 12l5 5L20 7",
  alert: "M12 3l10 18H2zM12 10v5M12 18v.01",
  box: "M4 7l8-4l8 4v10l-8 4l-8-4zM4 7l8 4l8-4M12 11v10",
  cart: "M3 4h2l2.5 11h10L20 8H6.5M9 20a1 1 0 1 0 0 .01M17 20a1 1 0 1 0 0 .01",
  play: "M8 5v14l11-7z",
  eye: "M2 12s3.6-7 10-7s10 7 10 7s-3.6 7-10 7s-10-7-10-7zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z",
  eyeOff: "M2 12s3.6-7 10-7s10 7 10 7s-3.6 7-10 7s-10-7-10-7zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6zM4 3l16 18",
};

export default function Icon({ name, className = "h-6 w-6", strokeWidth = 2 }) {
  const filled = name === "play";
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name] || PATHS.leaf} />
    </svg>
  );
}
