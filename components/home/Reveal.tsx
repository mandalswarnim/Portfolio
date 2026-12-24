"use client";

import { ReactNode, useRef } from "react";
import { MaskLines } from "@/components/animate-ui/editorial/Step";
import useSequence from "@/components/animate-ui/editorial/useSequence";

/**
 * Masked line-by-line heading reveal for headings that stand alone (TextReveal
 * plays on load, which suits only page heroes). Inside a <Sequence>, use
 * <MaskLines> or <Words> instead. The heading itself is observed: the lines
 * start clipped by their masks, so they would never report as visible.
 */
export default function Reveal({
  lines,
  className = "",
  as: Tag = "h2",
}: {
  lines: ReactNode[];
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useSequence(ref);
  return (
    <Tag ref={ref} className={className}>
      <MaskLines lines={lines} />
    </Tag>
  );
}
