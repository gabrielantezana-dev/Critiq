"use client";

import Image from "next/image";
import { useState } from "react";

function isWikimediaImage(src) {
  try {
    const url = new URL(src);
    return url.protocol === "https:"
      && ["upload.wikimedia.org", "thumb.wikimedia.org"].includes(url.hostname)
      && url.pathname.startsWith("/wikipedia/commons/");
  } catch {
    return false;
  }
}

export default function PlaceImage({ src, alt, sizes = "(max-width: 768px) 100vw, 33vw", className = "" }) {
  const [failedSrc, setFailedSrc] = useState("");

  if (!src || !isWikimediaImage(src) || failedSrc === src) {
    return (
      <div role="img" aria-label="No image available" className={`absolute inset-0 flex items-center justify-center bg-zinc-200 text-sm font-medium text-zinc-500 ${className}`}>
        No image
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      onError={() => setFailedSrc(src)}
      className={`object-cover ${className}`}
    />
  );
}
