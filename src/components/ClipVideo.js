"use client";
import { useEffect, useRef } from "react";

// Plays only the clipped part of a video (start → end seconds), set by the admin.
export default function ClipVideo({ src, start, end, className = "" }) {
  // Videos kept in public/photos have a cover picture with the same name.
  const poster = src.startsWith("/photos/") ? src.replace(/\.\w+$/, ".webp") : undefined;
  const ref = useRef(null);
  const s = Number(start) || 0;
  const e = end !== null && end !== undefined && end !== "" ? Number(end) : null;

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const onLoaded = () => {
      if (s > 0) v.currentTime = s;
    };
    const onTime = () => {
      if (e !== null && v.currentTime >= e) {
        v.pause();
        v.currentTime = s;
      }
      if (v.currentTime < s - 0.25) v.currentTime = s;
    };
    v.addEventListener("loadedmetadata", onLoaded);
    v.addEventListener("timeupdate", onTime);
    return () => {
      v.removeEventListener("loadedmetadata", onLoaded);
      v.removeEventListener("timeupdate", onTime);
    };
  }, [s, e]);

  const frag = `#t=${s}${e !== null ? `,${e}` : ""}`;
  return (
    <video ref={ref} controls playsInline preload={poster ? "none" : "metadata"} poster={poster} className={className}>
      <source src={`${src}${frag}`} />
    </video>
  );
}
