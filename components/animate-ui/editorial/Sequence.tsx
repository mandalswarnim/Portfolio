"use client";

import { ReactNode, useRef } from "react";
import useSequence from "./useSequence";

/**
 * Coordinates one group of reveals. Children stay server-rendered: place
 * <Step>, <Words>, <MaskLines> and <Shot> inside at any depth and order them
 * with `i` (one stagger interval each). Don't nest sequences.
 */
export default function Sequence({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useSequence(ref);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
