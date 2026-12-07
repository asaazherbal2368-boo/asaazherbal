"use client";
import Image from "next/image";
import { useState } from "react";

export default function ProductGallery({ images = [], alt }) {
  const [active, setActive] = useState(0);
  if (!images.length) return null;
  const src = images[active];
  return (
    <div>
      <div className="card relative aspect-square overflow-hidden bg-gradient-to-br from-kraft-100 via-gold-50 to-leaf-50">
        <Image
          key={src}
          src={src}
          alt={alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          unoptimized={src.endsWith(".svg")}
          className="object-contain p-8"
        />
      </div>
      {images.length > 1 && (
        <div className="mt-4 grid grid-cols-4 gap-3">
          {images.map((img, i) => (
            <button
              key={img + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Image ${i + 1}`}
              aria-current={i === active}
              className={`relative aspect-square overflow-hidden rounded-2xl border-2 bg-white transition ${
                i === active ? "border-gold-500 ring-4 ring-gold-200" : "border-kraft-200 hover:border-gold-300"
              }`}
            >
              <Image src={img} alt="" fill sizes="120px" unoptimized={img.endsWith(".svg")} className="object-contain p-2" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
