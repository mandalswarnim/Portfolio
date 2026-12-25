"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import cards from "@/components/animate-ui/editorial/cards.module.css";
import styles from "@/components/animate-ui/editorial/rail.module.css";
import { Step } from "@/components/animate-ui/editorial/Step";
import useSequence from "@/components/animate-ui/editorial/useSequence";
import Reveal from "@/components/home/Reveal";

/**
 * "What I do": on large screens the section pins and vertical scrolling slides
 * the row of cards sideways. Smaller screens, and anyone who prefers reduced
 * motion, get a native swipeable row.
 */

type Item = { num: string; title: string; desc: string };

const CARD_STYLES = [
  "bg-background text-charcoal",
  "bg-accent text-charcoal",
  "bg-primary text-white",
  "border border-white/25 text-white",
];

const PINNED = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/**
 * Pin progress → how far along the rail is. Straight and tied to the scroll for
 * most of the way, with a short ramp at each end so the row never jerks into or
 * out of motion.
 */
const HOLD = 0.05;
const RAMP = 0.12;
function travel(progress: number) {
  const t = Math.min(1, Math.max(0, (progress - HOLD) / (1 - 2 * HOLD)));
  const speed = 1 / (1 - RAMP);
  if (t < RAMP) return (speed * t * t) / (2 * RAMP);
  if (t > 1 - RAMP) return 1 - (speed * (1 - t) ** 2) / (2 * RAMP);
  return speed * (t - RAMP / 2);
}

export default function ExpertiseRail({ items, bg }: { items: Item[]; bg: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  useSequence(rowRef);

  useEffect(() => {
    const row = rowRef.current!;
    const pinned = window.matchMedia(PINNED);
    const measure = () => setDistance(pinned.matches ? Math.max(0, row.scrollWidth - window.innerWidth + 48) : 0);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(row);
    window.addEventListener("resize", measure);
    pinned.addEventListener("change", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      pinned.removeEventListener("change", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const along = useTransform(scrollYProgress, travel);
  const x = useTransform(() => -distance * along.get());

  return (
    <section ref={sectionRef} data-bg={bg} className="relative lg:h-[260vh]">
      <div className="flex flex-col justify-center py-24 lg:sticky lg:top-20 lg:h-[calc(100vh-80px)] lg:overflow-hidden lg:py-0">
        <div className="mx-auto mb-12 w-full max-w-6xl px-6">
          <Reveal
            lines={["What I do"]}
            className="font-display text-5xl uppercase leading-[0.95] text-white md:text-7xl"
          />
        </div>

        <motion.div
          ref={rowRef}
          style={{ x }}
          // Focusable so the swipe row (below lg, or zoomed) can be scrolled with the arrow keys.
          tabIndex={0}
          role="region"
          aria-label="What I do"
          className="flex snap-x snap-mandatory scroll-px-6 gap-6 overflow-x-auto px-6 pb-4 [scrollbar-width:none] lg:snap-none [&::-webkit-scrollbar]:hidden lg:overflow-visible lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]"
        >
          {items.map((item, i) => (
            <Step key={item.num} i={i + 1} className="shrink-0 snap-start">
              <div
                className={`flex h-[360px] w-[300px] flex-col rounded-[2rem] p-8 md:h-[420px] md:w-[380px] ${styles.card} ${cards.lift} ${CARD_STYLES[i % CARD_STYLES.length]}`}
              >
                <span className={`mb-auto font-mono text-sm ${styles.num}`}>{item.num}</span>
                <h3 className="mb-4 font-display text-2xl uppercase leading-tight md:text-3xl">{item.title}</h3>
                <p className="text-sm leading-relaxed opacity-80 md:text-base">{item.desc}</p>
              </div>
            </Step>
          ))}
        </motion.div>

        {/* The pinned row has no scrollbar, so this shows how much is left. */}
        {distance > 0 && (
          <div aria-hidden className="absolute inset-x-0 bottom-8">
            <div className="mx-auto max-w-6xl px-6">
              <div className="h-0.5 bg-white/15">
                <motion.div style={{ scaleX: along }} className="h-full origin-left bg-accent" />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
