"use client";

import { useEffect, useRef } from "react";
import type { Testimonial } from "@/content/types";
import { ArrowLeftIcon, ArrowRightIcon } from "./icons";
import { TestimonialCard } from "./testimonial";

const AUTO_SCROLL_SPEED = 24;

export function TestimonialCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const pointerRef = useRef(false);
  const keyboardRef = useRef(false);
  const manualScrollUntilRef = useRef(0);
  const displayTestimonials =
    testimonials.length === 1 ? [...testimonials, ...testimonials, ...testimonials] : testimonials;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;
    let previousTime = performance.now();

    const tick = () => {
      const time = performance.now();
      const elapsed = Math.min(time - previousTime, 1000);
      previousTime = time;

      if (!pausedRef.current && !reducedMotion.matches && time >= manualScrollUntilRef.current) {
        const maxScroll = container.scrollWidth - container.clientWidth;
        if (maxScroll > 0) {
          if (container.scrollLeft >= maxScroll - 1) {
            container.scrollLeft = 0;
          } else {
            container.scrollLeft += (AUTO_SCROLL_SPEED * elapsed) / 1000;
          }
        }
      }

    };

    timer = window.setInterval(tick, 50);
    return () => window.clearInterval(timer);
  }, []);

  const updatePaused = () => {
    pausedRef.current = pointerRef.current || keyboardRef.current;
  };

  const scroll = (direction: -1 | 1) => {
    const container = containerRef.current;
    if (!container) return;

    manualScrollUntilRef.current = performance.now() + 1000;
    const maxScroll = container.scrollWidth - container.clientWidth;
    if (direction === 1 && container.scrollLeft >= maxScroll - 1) {
      container.scrollLeft = 0;
      return;
    }
    if (direction === -1 && container.scrollLeft <= 1) {
      container.scrollLeft = maxScroll;
      return;
    }

    container.scrollBy({ left: direction * container.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={containerRef}
        role="region"
        aria-label="Testimonials carousel"
        tabIndex={0}
        onPointerDown={() => {
          pointerRef.current = true;
          updatePaused();
        }}
        onPointerUp={() => {
          pointerRef.current = false;
          updatePaused();
        }}
        onPointerCancel={() => {
          pointerRef.current = false;
          updatePaused();
        }}
        onKeyDown={() => {
          keyboardRef.current = true;
          updatePaused();
        }}
        onKeyUp={() => {
          keyboardRef.current = false;
          updatePaused();
        }}
        className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="flex w-max gap-5 pr-5">
          {displayTestimonials.map((testimonial, index) => (
            <div
              key={`${testimonial.id}-${index}`}
              aria-hidden={index > 0 && testimonials.length === 1 ? true : undefined}
              inert={index > 0 && testimonials.length === 1 ? true : undefined}
              className="w-[calc(100vw-2rem)] shrink-0 sm:w-[36rem]"
            >
              <TestimonialCard testimonial={testimonial} />
            </div>
          ))}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-2 right-2 flex items-center justify-between">
        <button
          type="button"
          aria-label="Scroll to previous testimonial"
          onClick={() => scroll(-1)}
          className="pointer-events-auto flex size-11 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:border-accent hover:text-accent focus-visible:outline-2"
        >
          <ArrowLeftIcon width={20} height={20} />
        </button>
        <button
          type="button"
          aria-label="Scroll to next testimonial"
          onClick={() => scroll(1)}
          className="pointer-events-auto flex size-11 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:border-accent hover:text-accent focus-visible:outline-2"
        >
          <ArrowRightIcon width={20} height={20} />
        </button>
      </div>
    </div>
  );
}
