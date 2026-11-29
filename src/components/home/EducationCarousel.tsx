"use client";

import { useState, useEffect, useCallback, type KeyboardEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, HelpCircle, Pause } from "lucide-react";
import { EDUCATION_CARDS } from "@/data/educationCards";

const AUTO_ROTATE_MS = 10000;

export default function EducationCarousel() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTouched, setIsTouched] = useState(false);

  const isPaused = isHovered || isFocused || isTouched || Boolean(prefersReducedMotion);
  const total = EDUCATION_CARDS.length;
  const currentCard = EDUCATION_CARDS[activeIndex];

  const goNext = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goToIndex = (index: number) => {
    if (index === activeIndex) return;
    setDirection(index > activeIndex ? 1 : -1);
    setActiveIndex(index);
  };

  useEffect(() => {
    if (isPaused || total <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      goNext();
    }, AUTO_ROTATE_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [isPaused, total, goNext]);

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    }
  };

  return (
    <section
      className="w-full max-w-4xl mx-auto px-4 py-16 mb-12 z-10"
      aria-roledescription="carousel"
      aria-label="Financial concepts guide"
    >
      <div
        tabIndex={0}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setIsTouched(false);
        }}
        onTouchStart={() => setIsTouched(true)}
        onTouchEnd={() => setIsTouched(false)}
        onFocus={() => setIsFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsFocused(false);
          }
        }}
        onKeyDown={handleKeyDown}
        className="glass-card p-8 sm:p-10 md:p-14 text-center rounded-3xl border border-secondary/20 relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/5 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -ml-32 -mb-32 pointer-events-none" />

        <div className="flex items-center justify-between mb-6 relative z-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            {activeIndex + 1} / {total}
          </span>
          <div className="inline-flex items-center justify-center p-3 bg-secondary/10 text-secondary rounded-full">
            <HelpCircle size={26} aria-hidden="true" />
          </div>
          <span
            className="text-xs font-medium text-gray-500 inline-flex items-center gap-1 min-w-[64px] justify-end"
            aria-hidden="true"
          >
            {isHovered || isFocused || isTouched ? (
              <>
                <Pause size={12} /> Paused
              </>
            ) : (
              ""
            )}
          </span>
        </div>

        <div aria-live="polite" className="min-h-[168px] flex flex-col justify-center relative z-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentCard.id}
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, x: direction * 20 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                prefersReducedMotion
                  ? undefined
                  : { opacity: 0, x: direction * -20 }
              }
              transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: "easeOut" }}
            >
              <h2 className="text-2xl md:text-3xl font-bold text-primary mb-4 font-serif">
                {currentCard.title}
              </h2>
              <p className="text-base sm:text-lg md:text-xl text-gray-800 leading-relaxed max-w-2xl mx-auto font-medium mb-6">
                {currentCard.summary}
              </p>
              {currentCard.href && (
                <Link
                  href={currentCard.href}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:text-secondary-hover underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded"
                >
                  Learn more
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Controls */}
        <div className="mt-8 flex items-center justify-between gap-4 relative z-10">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous concept"
            className="p-2.5 rounded-full border border-primary/15 bg-white/80 hover:bg-white text-primary hover:border-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2 flex-wrap justify-center" role="tablist" aria-label="Select concept">
            {EDUCATION_CARDS.map((card, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={card.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show ${card.title}`}
                  onClick={() => goToIndex(idx)}
                  className={`h-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                    active
                      ? "w-7 bg-secondary"
                      : "w-2.5 bg-primary/20 hover:bg-primary/40"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next concept"
            className="p-2.5 rounded-full border border-primary/15 bg-white/80 hover:bg-white text-primary hover:border-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
