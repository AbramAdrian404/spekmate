"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { needVisual } from "@/lib/need-visuals";
import type { NeedInfo, Recommendation } from "@/lib/types";
import { HeroStage } from "./hero-stage";

interface Slide {
  need: NeedInfo;
  item: Recommendation;
}

const SWIPE_PX = 48;

/**
 * The hero, as a carousel of real recommendations: one laptop per need. Arrows, the need tabs, the keyboard (left and
 * right arrows while the carousel has focus) and a swipe or drag all move between them. It never moves on its own, so
 * nothing changes under someone who is reading.
 *
 * The picture and its shelf label are decoration (each laptop has its own page), so only the controls and the live
 * caption are read out.
 */
export function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [moved, setMoved] = useState(false);
  const start = useRef<number | null>(null);

  if (slides.length === 0) return <HeroStage featured={null} needName={null} />;

  const count = slides.length;
  const go = (next: number, dir: 1 | -1) => {
    setDirection(dir);
    setMoved(true);
    setIndex(((next % count) + count) % count);
  };
  const prev = () => go(index - 1, -1);
  const next = () => go(index + 1, 1);
  const current = slides[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Contoh laptop yang direkomendasikan"
      className={`tone-${needVisual(current.need.id).tone} w-full outline-none`}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") prev();
        if (event.key === "ArrowRight") next();
      }}
    >
      {count > 1 ? (
        <div role="group" aria-label="Pilih kebutuhan" className="mb-3 flex flex-wrap gap-x-5">
          {slides.map((slide, i) => (
            <button key={slide.need.id} type="button" aria-pressed={i === index} className="hero-tab" data-selected={i === index} onClick={() => go(i, i >= index ? 1 : -1)}>
              {slide.need.short_name}
            </button>
          ))}
        </div>
      ) : null}

      <div
        className="touch-pan-y select-none overflow-hidden"
        onPointerDown={(event) => {
          start.current = event.clientX;
        }}
        onPointerUp={(event) => {
          if (start.current === null) return;
          const dx = event.clientX - start.current;
          start.current = null;
          if (dx > SWIPE_PX) prev();
          else if (dx < -SWIPE_PX) next();
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
      >
        <div key={index} className={moved ? "hero-slide" : undefined} data-direction={direction}>
          <HeroStage featured={current.item} needName={current.need.name} />
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {current.item.model_name}, untuk {current.need.name.toLowerCase()}. Laptop {index + 1} dari {count}.
      </p>
      <div className="mt-3 flex items-center gap-2">
        {count > 1 ? (
          <>
            <button type="button" onClick={prev} aria-label="Laptop sebelumnya" className="hero-arrow">
              <ArrowLeft aria-hidden="true" className="size-5" />
            </button>
            <button type="button" onClick={next} aria-label="Laptop berikutnya" className="hero-arrow">
              <ArrowRight aria-hidden="true" className="size-5" />
            </button>
          </>
        ) : null}
        <Link href={`/laptop/${encodeURIComponent(current.item.model_id)}`} className="ml-auto inline-flex min-h-11 items-center font-semibold text-accent">
          Lihat detailnya
        </Link>
      </div>
    </section>
  );
}
