"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { withBasePath } from "@/lib/utils";

/** Photos of one gift set: swipe on phones, arrows on every screen. */
export default function PlanPhotos({ images, name }: { images: string[]; name: string }) {
  const t = useTranslations("corporateGifts.plans");
  const strip = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  const show = (index: number) => {
    const el = strip.current;
    if (!el) return;
    el.scrollTo({ left: ((index + images.length) % images.length) * el.clientWidth, behavior: "smooth" });
  };

  return (
    <>
      <div
        ref={strip}
        onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="absolute inset-0 flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((src, i) => (
          <div key={src} className="relative h-full w-full flex-none snap-start">
            <Image
              src={withBasePath(src)}
              alt={images.length > 1 ? `${name} (${i + 1}/${images.length})` : name}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <>
          {([-1, 1] as const).map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => show(current + step)}
              aria-label={`${t(step < 0 ? "previousPhoto" : "nextPhoto")}: ${name}`}
              className={`absolute top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full cursor-pointer ${step < 0 ? "left-2" : "right-2"}`}
              style={{ backgroundColor: "rgba(41, 41, 31, 0.7)", color: "#FFFFFF", fontSize: "20px", lineHeight: "1" }}
            >
              {step < 0 ? "‹" : "›"}
            </button>
          ))}
          <div className="absolute bottom-3 inset-x-0 z-10 flex justify-center pointer-events-none" aria-hidden="true">
            <div className="flex gap-1.5 rounded-full px-2 py-1.5" style={{ backgroundColor: "rgba(41, 41, 31, 0.7)" }}>
              {images.map((src, i) => (
                <span
                  key={src}
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: i === current ? "#FFFFFF" : "rgba(255, 255, 255, 0.4)" }}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
