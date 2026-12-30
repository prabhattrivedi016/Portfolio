"use client";

import { useEffect, useState } from "react";

/** Time each picture stays, in milliseconds */
const PAUSE = 4000;

/** Pictures of a project that change in a loop. Stops while the pointer or focus is on them. */
export function ProjectImages({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const shown = index % images.length;

  useEffect(() => {
    if (paused || images.length < 2) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setIndex(shown + 1), PAUSE);
    return () => clearTimeout(timer);
  }, [shown, paused, images.length]);

  return (
    <div
      className="cover shots"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {images.map((image, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- already small, with its own cache
        <img
          key={image}
          src={image}
          alt={`${title}, picture ${i + 1} of ${images.length}`}
          aria-hidden={i !== shown}
          loading="lazy"
          data-on={i === shown || undefined}
        />
      ))}
      {images.length > 1 && (
        <div className="dots">
          {images.map((image, i) => (
            <button
              key={image}
              type="button"
              aria-label={`Show picture ${i + 1} of ${title}`}
              aria-pressed={i === shown}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
