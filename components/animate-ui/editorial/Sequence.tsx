"use client";

import { ReactNode, useRef } from "react";
import useSequence from "./useSequence";

/**
 * Coordinates one group of reveals. Children stay server-rendered: place
 * <Step>, <Words>, <MaskLines> and <Shot> inside at any depth and order them
 * with `i` (one stagger interval each). Don't nest sequences. `amount` (0–1)
 * holds the start until that share of the group has scrolled into view.
 */
export default function Sequence({
  children,
  className,
  amount,
}: {
  children: ReactNode;
  className?: string;
  amount?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useSequence(ref, amount);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
