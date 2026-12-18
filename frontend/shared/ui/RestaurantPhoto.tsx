"use client";

import { useState } from "react";

type RestaurantPhotoProps = {
  name: string;
  imageUrl: string;
  /** Classes of the photo and of its fallback (size, hover, dimmed state…). */
  className?: string;
  /** Size of the initial shown when there's no photo. */
  initialClassName?: string;
  /** Alt text; empty when the photo is decorative. */
  alt?: string;
};

/**
 * Mount it with `key={imageUrl}` so a new URL gets a fresh try.
 */
export function RestaurantPhoto({
  name,
  imageUrl,
  className = "",
  initialClassName = "text-[56px]",
  alt = "",
}: RestaurantPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (!imageUrl || failed) {
    return (
      <div
        aria-hidden="true"
        className={`grid place-items-center ${className}`}
        style={{
          backgroundImage:
            "linear-gradient(135deg, var(--color-eco-100), var(--color-olive-cream))",
        }}
      >
        <span
          className={`font-display leading-none font-bold text-eco-700 ${initialClassName}`}
        >
          {name.charAt(0)}
        </span>
      </div>
    );
  }

  return (
    // A plain <img>: photos are any URL the restaurant loads, so next/image
    // can't list their hosts in `images.remotePatterns`.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageUrl}
      alt={alt}
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
