"use client";

import { useState } from "react";
import Image from "next/image";

type ProductGalleryProps = {
  images: string[];
  title: string;
};

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = images[selectedIndex] ?? images[0];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-xs border border-soft-zinc bg-light-zinc">
        <Image
          src={selected}
          alt={title}
          fill
          sizes="(max-width: 1023px) 100vw, 58vw"
          className="object-cover"
          unoptimized
          priority
        />
      </div>
      {images.length > 1 ? (
        <div className="grid grid-cols-4 gap-2">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`Gambar ${index + 1} dari ${images.length}`}
              aria-current={index === selectedIndex}
              className={`relative aspect-square w-full overflow-hidden rounded-xs border bg-light-zinc ${
                index === selectedIndex
                  ? "border-ink"
                  : "border-soft-zinc"
              }`}
            >
              <Image
                src={image}
                alt=""
                width={80}
                height={80}
                unoptimized
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
