"use client";
import Image from "next/image";
import { useState } from "react";

export default function ProductGallery({ images = [], alt }) {
  const [active, setActive] = useState(0);
  if (!images.length) return null;
  const src = images[active];
  return (
    <div>
      <div className="card relative aspect-square overflow-hidden bg-white">
        <Image
          key={src}
          src={src}
          alt={alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          unoptimized={src.endsWith(".svg")}
          className="gallery-photo object-contain"
        />
      </div>
      {images.length > 1 && (
        <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-7">
          {images.map((img, i) => (
            <button
              key={img + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Image ${i + 1}`}
              aria-current={i === active}
              className={`relative aspect-square overflow-hidden rounded-lg border-2 bg-white transition ${
                i === active ? "border-leaf-700" : "border-transparent hover:border-kraft-300"
              }`}
            >
              <Image src={img} alt="" fill sizes="120px" unoptimized={img.endsWith(".svg")} className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
