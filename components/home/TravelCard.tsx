"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import styles from "@/components/animate-ui/editorial/travel.module.css";
import HeroPortrait from "@/components/HeroPortrait";
import { useChapter } from "@/components/home/Chapters";
import { colors } from "@/lib/theme";

/**
 * Desktop centrepiece that stays on screen through the hero and project
 * chapters: the ASCII portrait first, then each project's real screen. Each
 * chapter sets one state per card and travel.module.css plays the swap, while
 * two coloured plates behind them rearrange.
 */

export type Screen = { src: string; url: string; alt: string; note?: string }; // note: small tag in the URL bar, e.g. "Sample data"

const PLATES: [string, string][] = [
  [colors.primary, colors.accent],
  [colors.accent, colors.primary],
  [colors.background, colors.charcoal],
];
// [x, y, rotate] for the two plates, per chapter.
const POSES: [number, number, number][][] = [
  [
    [-70, -50, -10],
    [80, 70, 8],
  ],
  [
    [90, -80, 12],
    [-90, 60, -6],
  ],
  [
    [-80, 80, 6],
    [70, -70, -12],
  ],
];

// Critically damped: the plates arrive with the card and stop dead.
const spring = { type: "spring", stiffness: 85, damping: 19, mass: 1 } as const;

export default function TravelCard({ screens }: { screens: Screen[] }) {
  const { card } = useChapter();
  const reduced = useReducedMotion(); // MotionConfig stops movement but not colour
  const pose = POSES[card % POSES.length];
  const colours = PLATES[card % PLATES.length];

  const state = (i: number) => (i === card ? "active" : i < card ? "past" : "next");

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {/* Coloured plates */}
      {pose.map(([x, y, rotate], i) => (
        <motion.div
          key={i}
          aria-hidden
          initial={false}
          animate={{ x, y, rotate, backgroundColor: colours[i] }}
          transition={reduced ? { duration: 0 } : spring}
          className={`absolute h-[52%] w-[62%] rounded-[2.5rem] ${styles.plate}`}
        />
      ))}

      {/* 0: the ASCII portrait */}
      <div data-state={state(0)} className={`relative z-10 w-full max-w-md ${styles.card}`}>
        <HeroPortrait active={card === 0} />
      </div>

      {/* 1…n: project screens in a browser frame */}
      {screens.map((s, n) => (
        <div
          key={s.src}
          data-state={state(n + 1)}
          aria-hidden={card !== n + 1}
          className={`absolute z-10 w-[min(560px,92%)] ${styles.card}`}
        >
          <div className="overflow-hidden rounded-2xl border border-black/10 bg-[#F3F1EC] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)]">
            <div className="flex items-center gap-1.5 border-b border-black/10 px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
              <span
                className={`ml-3 truncate rounded-md bg-white px-3 py-0.5 text-[11px] text-muted ${styles.caption}`}
              >
                {s.url}
              </span>
              {s.note && (
                <span
                  className={`ml-auto shrink-0 rounded-full bg-charcoal/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-charcoal/60 ${styles.caption}`}
                >
                  {s.note}
                </span>
              )}
            </div>
            <div className="relative aspect-[16/10]">
              <div className={styles.shot}>
                <div className={styles.zoom}>
                  <Image src={s.src} alt={s.alt} fill sizes="560px" className="object-cover object-top" />
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
