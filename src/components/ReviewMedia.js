import Image from "next/image";
import { mediaUrl } from "@/lib/review-media";

/** Photos and video of one review. */
export default function ReviewMedia({ review, className = "" }) {
  const images = review.images || [];
  if (!images.length && !review.video) return null;
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {images.map((p, i) => (
        <a key={p} href={mediaUrl(p)} target="_blank" rel="noopener noreferrer" className="relative block h-28 w-28 overflow-hidden rounded-md border border-kraft-200 bg-kraft-100">
          <Image src={mediaUrl(p)} alt={`${review.name} ${i + 1}`} fill sizes="112px" unoptimized className="object-cover" />
        </a>
      ))}
      {review.video && <video src={`${mediaUrl(review.video)}#t=0.1`} controls playsInline preload="metadata" className="h-56 max-w-full rounded-md bg-black" />}
    </div>
  );
}
