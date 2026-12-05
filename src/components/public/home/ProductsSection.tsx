"use client";

import Image, { StaticImageData } from "next/image";
import Link from "next/link";
import { motion, PanInfo, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { StartLink, useStartHref } from "@/components/public/StartLink";

interface Product {
  id: number;
  image: StaticImageData | string;
  alt: string;
}

interface ProductsSectionProps {
  products: Product[];
  title?: string;
  subtitle?: string;
}

const AUTOPLAY_MS = 4000;
// After the visitor drags or clicks, wait this long before playing again.
const RESUME_AFTER_MS = 8000;
// How far (px) or how fast (px/s) a drag must go to change the card.
const SWIPE_DISTANCE = 60;
const SWIPE_SPEED = 400;

/** How far the side cards spread out: less on small screens so they stay visible. */
function subscribeResize(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}
function getSpread() {
  const w = window.innerWidth;
  return w < 640 ? 0.42 : w < 1024 ? 0.7 : 1;
}

export function ProductsSection({
  products,
  title = "Real Products, Real Results",
  subtitle = "See how our platform helps you track and analyze effectively",
}: ProductsSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [dragging, setDragging] = useState(false);
  const reduceMotion = useReducedMotion();
  const spread = useSyncExternalStore(subscribeResize, getSpread, () => 1);
  const justDragged = useRef(false);
  // True right after the visitor changed the card: the next auto-advance waits longer.
  const userMoved = useRef(false);
  const { loggedIn } = useStartHref();
  const count = products.length;

  const autoplay = !reduceMotion && !hovering && !dragging;

  useEffect(() => {
    if (!autoplay || count < 2) return;
    const wait = userMoved.current ? RESUME_AFTER_MS : AUTOPLAY_MS;
    const timer = setTimeout(() => {
      userMoved.current = false;
      setCurrentIndex((prev) => (prev + 1) % count);
    }, wait);
    return () => clearTimeout(timer);
  }, [autoplay, count, currentIndex]);

  function goTo(index: number) {
    setCurrentIndex(((index % count) + count) % count);
    userMoved.current = true;
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    setDragging(false);
    const { offset, velocity } = info;
    if (offset.x < -SWIPE_DISTANCE || velocity.x < -SWIPE_SPEED) goTo(currentIndex + 1);
    else if (offset.x > SWIPE_DISTANCE || velocity.x > SWIPE_SPEED) goTo(currentIndex - 1);
    // A drag also fires a click on the card under the pointer: ignore that one.
    justDragged.current = Math.abs(offset.x) > 5;
    setTimeout(() => (justDragged.current = false), 0);
  }

  const arrow =
    "absolute top-1/2 z-20 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white backdrop-blur transition-colors hover:border-[#00E5FF] hover:text-[#00E5FF] sm:size-12";

  return (
    <section className="w-full overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-12 flex flex-col items-center text-center sm:mb-16">
          <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl md:text-5xl">{title}</h2>
          <p className="mb-8 max-w-2xl text-base text-slate-400 sm:text-lg">{subtitle}</p>

          <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
            <StartLink className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#00E5FF] px-6 py-3 font-semibold text-black transition-colors hover:bg-[#00E5FF]/90">
              {loggedIn ? "Open my dashboard" : "Get Started"} <ArrowRight className="size-5" />
            </StartLink>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-black px-6 py-3 font-semibold text-white transition-colors hover:bg-black/80"
            >
              Reach Out
            </Link>
          </div>
        </div>

        <div
          className="relative flex h-[420px] items-center justify-center sm:h-[480px] md:h-[550px]"
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          role="region"
          aria-roledescription="carousel"
          aria-label="Example products"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") goTo(currentIndex + 1);
            if (e.key === "ArrowLeft") goTo(currentIndex - 1);
          }}
        >
          {/* Drag or swipe anywhere on the cards to change them. */}
          <motion.div
            className={`relative h-full w-[260px] touch-pan-y sm:w-[300px] md:w-[400px] ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            dragMomentum={false}
            onDragStart={() => setDragging(true)}
            onDragEnd={handleDragEnd}
          >
            {products.map((product, index) => {
              let offset = index - currentIndex;
              // Wrap around so the list never ends.
              if (offset > count / 2) offset -= count;
              if (offset < -count / 2) offset += count;

              const absOffset = Math.abs(offset);
              if (absOffset > 2) return null;

              const cardWidth = absOffset === 0 ? "100%" : absOffset === 1 ? "85%" : "70%";
              const scale = absOffset === 0 ? 1 : absOffset === 1 ? 0.9 : 0.8;
              const opacity = absOffset === 0 ? 1 : absOffset === 1 ? 0.8 : 0.5;
              const xPosition = Math.sign(offset) * (absOffset === 1 ? 260 : absOffset === 2 ? 480 : 0) * spread;

              return (
                <motion.div
                  key={product.id}
                  initial={false}
                  animate={{
                    x: `calc(-50% + ${xPosition}px)`,
                    scale,
                    width: cardWidth,
                    zIndex: 10 - absOffset,
                    opacity,
                    filter: `blur(${absOffset}px)`,
                  }}
                  transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 150, damping: 20 }}
                  onClick={() => {
                    if (!justDragged.current && offset !== 0) goTo(index);
                  }}
                  className="absolute top-0 left-1/2 flex h-full items-center justify-center select-none"
                  aria-hidden={offset !== 0}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900 shadow-2xl sm:rounded-[2.5rem]">
                    <Image
                      src={product.image}
                      alt={product.alt}
                      fill
                      draggable={false}
                      className="pointer-events-none object-cover"
                      sizes="(max-width: 640px) 260px, 400px"
                      priority={absOffset === 0}
                    />
                    <div className="absolute inset-0 bg-black transition-opacity duration-500" style={{ opacity: absOffset * 0.25 }} />
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          <button type="button" onClick={() => goTo(currentIndex - 1)} className={`${arrow} left-0 sm:left-4`} aria-label="Previous product">
            <ChevronLeft className="size-6" />
          </button>
          <button type="button" onClick={() => goTo(currentIndex + 1)} className={`${arrow} right-0 sm:right-4`} aria-label="Next product">
            <ChevronRight className="size-6" />
          </button>
        </div>

        <div className="mt-10 flex justify-center gap-3 sm:mt-14">
          {products.map((product, index) => (
            <button
              key={product.id}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Show product ${index + 1} of ${count}`}
              aria-current={index === currentIndex}
              className="flex h-6 items-center"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-500 ${
                  index === currentIndex ? "w-12 bg-[#00E5FF]" : "w-3 bg-slate-700 hover:bg-slate-500"
                }`}
              />
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-slate-500">Drag, swipe or use the arrows to see more</p>
      </div>
    </section>
  );
}
