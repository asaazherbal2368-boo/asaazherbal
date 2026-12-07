import Image from "next/image";

// Our own media: brand SVGs (served as-is) and Drive files via /api/media (optimised by Next).
export default function MediaImage({ src, alt, className = "", sizes = "(max-width: 768px) 100vw, 50vw", priority = false, fill = true, width, height }) {
  if (!src) return null;
  const unoptimized = src.endsWith(".svg");
  if (fill) {
    return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={unoptimized} className={className} />;
  }
  return <Image src={src} alt={alt} width={width} height={height} priority={priority} unoptimized={unoptimized} className={className} />;
}
