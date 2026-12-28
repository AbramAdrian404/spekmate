"use client";

import Image from "next/image";
import { type ReactNode, useState } from "react";
import { photoFrame } from "@/lib/photo-frame";
import { isOptimisablePhoto } from "@/lib/photo-hosts";
import type { ModelImage } from "@/lib/types";
import { LaptopArt } from "./laptop-art";

interface Props {
  image: ModelImage | null | undefined;
  fallbackAlt: string;
  className?: string;
  /** Load at once: for the one photo that is the page's main picture. */
  priority?: boolean;
  /** How wide the photo is on screen, for picking the right file size. Same syntax as the `sizes` attribute. */
  sizes?: string;
  /** Draw the photo's own plate. Off when the photo sits on a plate its parent already draws. */
  plate?: boolean;
  /** Shown when the photo cannot be loaded at all (the maker's server is down or blocks it). Defaults to the drawn laptop. */
  fallback?: ReactNode;
}

/**
 * A laptop photo shown whole (never cropped, so no port or edge is cut off).
 *
 * Photos from a maker's image server go through the Next.js optimiser, which serves a file sized for the card. If
 * that fails (the maker's server refused the optimiser, say), the original file is shown instead. Renders nothing
 * when there is no photo: a missing picture is simply absent, not a grey stand-in that looks like an error.
 */
export function ModelPhoto({ image, fallbackAlt, className = "", priority = false, sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw", plate = true, fallback }: Props) {
  const [optimiserFailed, setOptimiserFailed] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!image) return null;
  if (failed) {
    // A broken photo would show its alt text over the card. The drawn laptop keeps the card whole instead.
    return (
      <div className={`${plate ? "photo-plate rounded-xl" : ""} relative grid place-items-center overflow-hidden ${className}`}>
        {fallback ?? <LaptopArt className="w-3/4 max-w-[15rem]" />}
      </div>
    );
  }
  const alt = image.alt?.trim() || fallbackAlt;
  const optimise = isOptimisablePhoto(image.url) && !optimiserFailed;
  const frame = photoFrame(image.url);
  // A photo that is enlarged needs a larger file.
  const fileSizes = frame ? sizes.replace(/([\d.]+)(vw|rem)/g, (_, size, unit) => `${Math.ceil(Number(size) * Math.max(1, frame.zoom))}${unit}`) : sizes;

  return (
    <div className={`${plate ? "photo-plate rounded-xl" : ""} relative overflow-hidden ${className}`}>
      {/* The positions in photo-frame.ts are measured in a 4:3 box, so the photo gets one whatever shape its parent is. No transform on these two: it would stop the blending with the page. */}
      <div className="absolute inset-0 flex justify-center">
      <div className={`relative h-full shrink-0 ${frame ? "aspect-[4/3]" : "w-full"}`}>
      <div className="photo-img absolute inset-0 origin-top-left" style={frame ? { transform: frame.transform, clipPath: frame.clipPath } : undefined}>
      {optimise ? (
        <Image
          src={image.url}
          alt={alt}
          fill
          sizes={fileSizes}
          className="object-contain"
          loading={priority ? "eager" : "lazy"}
          {...(priority ? { fetchPriority: "high" as const } : {})}
          onError={() => setOptimiserFailed(true)}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- uploads come from this site's /api/media or a storage CDN with no fixed loader
        <img
          src={image.url}
          alt={alt}
          className="absolute inset-0 size-full object-contain"
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          {...(priority ? { fetchPriority: "high" as const } : {})}
        />
      )}
      </div>
      </div>
      </div>
    </div>
  );
}
