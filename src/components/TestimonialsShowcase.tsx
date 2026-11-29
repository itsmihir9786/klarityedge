"use client";

import { useState, useEffect, useCallback, type KeyboardEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, ArrowRight, Pause } from "lucide-react";
import { TESTIMONIALS } from "@/data/testimonials";

const AUTO_ROTATE_MS = 10000;

interface TestimonialsShowcaseProps {
  compact?: boolean;
}

export default function TestimonialsShowcase({
  compact = false,
}: TestimonialsShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTouched, setIsTouched] = useState(false);

  const total = TESTIMONIALS.length;
  const isPaused = isHovered || isFocused || isTouched || Boolean(prefersReducedMotion);
  const active = TESTIMONIALS[activeIndex];

  const goNext = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = window.setInterval(() => {
      goNext();
    }, AUTO_ROTATE_MS);
    return () => window.clearInterval(timer);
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

  if (total === 0) return null;

  return (
    <div className="space-y-10">
      {/* Spotlight Carousel */}
      <section
        aria-roledescription="carousel"
        aria-label="Client testimonials"
        className={compact ? "w-full max-w-4xl mx-auto px-4 py-10 z-10" : "w-full"}
      >
        {compact && (
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-primary font-serif mb-2">
              What Our <span className="text-secondary">Clients Say</span>
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              20+ Years Combined Founder Experience &bull; Trusted by investors across India
            </p>
          </div>
        )}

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
          className="glass-card p-8 sm:p-10 rounded-3xl border border-primary/15 relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
        >
          <div className="flex items-center justify-between mb-4">
            <Quote className="text-secondary/50" size={32} aria-hidden="true" />
            <span
              className="text-xs font-medium text-gray-500 inline-flex items-center gap-1"
              aria-hidden="true"
            >
              {isHovered || isFocused || isTouched ? (
                <>
                  <Pause size={12} /> Paused
                </>
              ) : (
                `${activeIndex + 1} / ${total}`
              )}
            </span>
          </div>

          <div aria-live="polite" className="min-h-[140px] flex flex-col justify-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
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
                transition={{ duration: prefersReducedMotion ? 0 : 0.28 }}
              >
                <p className="text-lg sm:text-xl text-gray-800 italic leading-relaxed mb-6">
                  &ldquo;{active.text}&rdquo;
                </p>
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {active.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-primary font-bold text-sm sm:text-base">
                        {active.name}
                      </p>
                      {active.roleOrCity && (
                        <p className="text-secondary text-xs sm:text-sm font-medium">
                          {active.roleOrCity}
                        </p>
                      )}
                    </div>
                  </div>
                  {active.date && (
                    <span className="text-xs text-gray-500">{active.date}</span>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200/70 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous testimonial"
                className="p-2 rounded-full border border-primary/15 bg-white hover:bg-surface text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next testimonial"
                className="p-2 rounded-full border border-primary/15 bg-white hover:bg-surface text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2" role="tablist" aria-label="Select testimonial">
              {TESTIMONIALS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Show testimonial from ${item.name}`}
                  onClick={() => {
                    setDirection(idx > activeIndex ? 1 : -1);
                    setActiveIndex(idx);
                  }}
                  className={`h-2.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                    idx === activeIndex
                      ? "w-7 bg-secondary"
                      : "w-2.5 bg-primary/20 hover:bg-primary/40"
                  }`}
                />
              ))}
            </div>

            {compact && (
              <Link
                href="/testimonials"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-primary hover:text-secondary transition-colors"
              >
                View all
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Full Responsive Grid on /testimonials */}
      {!compact && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TESTIMONIALS.map((testimonial) => (
            <div
              key={testimonial.id}
              className="glass-card p-7 relative border border-primary/10 hover:border-secondary/50 transition-all"
            >
              <Quote
                className="absolute top-6 right-6 text-primary/10"
                size={44}
                aria-hidden="true"
              />
              <p className="text-base sm:text-lg text-gray-700 mb-6 italic relative z-10 leading-relaxed">
                &ldquo;{testimonial.text}&rdquo;
              </p>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-primary font-semibold text-sm sm:text-base">
                      {testimonial.name}
                    </h3>
                    {testimonial.roleOrCity && (
                      <p className="text-secondary text-xs sm:text-sm">
                        {testimonial.roleOrCity}
                      </p>
                    )}
                  </div>
                </div>
                {testimonial.date && (
                  <span className="text-xs text-gray-500">{testimonial.date}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
