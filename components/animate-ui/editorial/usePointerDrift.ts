"use client";

import { useMotionValue, useSpring } from "framer-motion";
import { RefObject, useEffect } from "react";

const MAX = 5; // px, in any direction
// Slightly overdamped, so the card never swings past the pointer's pull.
const SPRING = { stiffness: 120, damping: 22, mass: 0.8 };

/**
 * Leans an element a few pixels toward the pointer and returns it to rest on
 * leave. Adapted from Animate UI's `primitives/effects/tilt` (see
 * LICENSE.animate-ui.md): same normalised pointer → motion value → spring
 * pipeline, but translation only, and measured on `area`, which does not move
 * with the drift. Apply the returned `x` / `y` to a child of `area`.
 *
 * Only mouse-like pointers, only while `active`, never under reduced motion.
 */
export default function usePointerDrift(area: RefObject<HTMLElement | null>, active: boolean) {
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const x = useSpring(tx, SPRING);
  const y = useSpring(ty, SPRING);

  useEffect(() => {
    const el = area.current;
    if (!el || !active) return;
    const allowed = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");

    const rest = () => {
      tx.set(0);
      ty.set(0);
    };
    const move = (e: PointerEvent) => {
      if (!allowed.matches || e.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      const pull = MAX / Math.max(1, Math.hypot(nx, ny)); // corners stay within MAX too
      tx.set(nx * pull);
      ty.set(ny * pull);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", rest);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", rest);
      rest();
    };
  }, [area, active, tx, ty]);

  return { x, y };
}
