"use client";

import { stagger as lineStagger } from "./tokens";
import styles from "./TextReveal.module.css";
import { ReactNode } from "react";

interface TextRevealProps {
  /** One entry per visual line. Each line slides up out of a clipped mask. */
  lines: ReactNode[];
  className?: string;
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "p";
}

/**
 * Editorial masked headline reveal — each line rises out of its own
 * overflow-hidden wrapper with a staggered delay.
 */
export default function TextReveal({
  lines,
  className = "",
  delay = 0,
  stagger = lineStagger,
  as: Tag = "h1",
}: TextRevealProps) {
  return (
    <Tag className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <span className={styles.line} style={{ animationDelay: `${delay + i * stagger}s` }}>
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
