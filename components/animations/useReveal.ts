"use client";

import { inView, useAnimationControls } from "framer-motion";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "./motion";

/** Only prepare offscreen content for a reveal. Already-painted content (including
 * a restored scroll position) must never disappear when hydration finishes. */
export default function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const controls = useAnimationControls();
  const reduced = useReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (!element || !window.IntersectionObserver) return;
    if (reduced || element.getBoundingClientRect().top < window.innerHeight) {
      controls.set("visible");
      return;
    }

    controls.set("hidden");
    return inView(element, () => {
      void controls.start("visible");
    });
  }, [controls, reduced]);

  return { ref, initial: "visible", animate: controls, onFocusCapture: () => controls.set("visible") };
}
