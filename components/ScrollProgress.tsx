"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { spring, useReducedMotion } from "@/components/animations/motion";
import { isDark, useChapterBg } from "@/components/home/chapterStore";

export default function ScrollProgress() {
  const chapter = useChapterBg();
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, spring.progress);

  return (
    <motion.div
      aria-hidden
      style={{ scaleX: reduced ? scrollYProgress : smooth }}
      className={`pointer-events-none absolute left-0 -bottom-px h-0.5 w-full origin-left ${chapter && isDark(chapter) ? "bg-accent" : "bg-primary"}`}
    />
  );
}
