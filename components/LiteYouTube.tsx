"use client";

import Image from "next/image";
import { useState } from "react";
import { youtubeThumbnailUrl } from "@/lib/youtube";

type LiteYouTubeProps = {
  id: string;
  title: string;
};

/**
 * Facades a YouTube embed: ships a compressed thumbnail until the visitor clicks,
 * then loads youtube-nocookie iframe once.
 */
export function LiteYouTube({ id, title }: LiteYouTubeProps) {
  const [active, setActive] = useState(false);
  const label = title.trim() || "YouTube video";

  if (active) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title={label}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        loading="lazy"
        className="absolute inset-0 h-full w-full border-0"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setActive(true)}
      className="group absolute inset-0 cursor-pointer outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      aria-label={`Play video: ${label}`}
    >
      <Image
        src={youtubeThumbnailUrl(id)}
        alt=""
        fill
        sizes="(min-width: 1024px) 42rem, 100vw"
        className="object-cover"
        loading="lazy"
        decoding="async"
      />
      <span className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/35" aria-hidden="true" />
      <span
        className="absolute top-1/2 left-1/2 flex h-14 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl bg-red-600/95 shadow-lg transition-transform group-hover:scale-105"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="ml-0.5 h-7 w-7 fill-white" aria-hidden="true">
          <path d="M8 5.14v13.72L19 12 8 5.14z" />
        </svg>
      </span>
      <span className="sr-only">{label}</span>
    </button>
  );
}
