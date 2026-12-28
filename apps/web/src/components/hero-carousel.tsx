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
 * The picture and its floating cards are decoration (each laptop is listed in full elsewhere), so only the controls
 * and the live caption are read out.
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
      className="hero-carousel mx-auto w-full max-w-[44rem] outline-none"
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") prev();
        if (event.key === "ArrowRight") next();
      }}
    >
      {count > 1 ? (
        <div role="group" aria-label="Pilih kebutuhan" className="mt-12 flex flex-wrap justify-center gap-2 lg:-mx-16">
          {slides.map((slide, i) => {
            const { Icon, tone } = needVisual(slide.need.id);
            const selected = i === index;
            return (
              <button
                key={slide.need.id}
                type="button"
                aria-pressed={selected}
                className={`tone-${tone} hero-tab`}
                data-selected={selected}
                onClick={() => go(i, i >= index ? 1 : -1)}
              >
                <Icon aria-hidden="true" className="size-5" />
                {slide.need.short_name}
              </button>
            );
          })}
        </div>
      ) : null}

      <div
        className="relative touch-pan-y select-none"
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
          <HeroStage featured={current.item} needName={current.need.name} quick={moved} />
        </div>

        {count > 1 ? (
          <>
            <button type="button" onClick={prev} aria-label="Laptop sebelumnya" className="hero-arrow left-0 sm:-left-6">
              <ArrowLeft aria-hidden="true" className="size-5" />
            </button>
            <button type="button" onClick={next} aria-label="Laptop berikutnya" className="hero-arrow right-0 sm:-right-6">
              <ArrowRight aria-hidden="true" className="size-5" />
            </button>
          </>
        ) : null}
      </div>

      <div className="flex flex-col items-center gap-3">
        <p aria-live="polite" className="text-sm text-ink-2">
          <span className="font-semibold text-ink">{current.item.model_name}</span>
          <span className="sr-only">
            , untuk {current.need.name.toLowerCase()}. Laptop {index + 1} dari {count}.
          </span>
        </p>
        <div className="flex items-center gap-4">
          {count > 1 ? (
            <span aria-hidden="true" className="flex gap-1.5">
              {slides.map((slide, i) => (
                <span key={slide.need.id} className="hero-dot" data-active={i === index} />
              ))}
            </span>
          ) : null}
          <Link href={`/laptop/${encodeURIComponent(current.item.model_id)}`} className="text-sm font-semibold text-accent no-underline hover:underline">
            Lihat detailnya
          </Link>
        </div>
      </div>
    </section>
  );
}
